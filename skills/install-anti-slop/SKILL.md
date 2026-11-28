---
name: install-anti-slop
description: Install and configure the generic and optional Effect anti-slop Oxlint plugins, plus a complexity baseline of built-in Oxlint rules, in a local TypeScript or JavaScript repository. Use whenever a user asks to add anti-slop lint rules, copy the anti-slop plugin, configure opinionated Oxlint rules, or migrate an existing local anti-slop setup.
---

# Install anti-slop

Install the bundled Oxlint plugin into the current repository and integrate it with the repository's existing lint setup. Preserve unrelated work and adapt to the project's package manager and configuration style.

## Procedure

1. Inspect the repository before changing it:
   - Read its agent instructions.
   - Check `git status` and preserve unrelated changes.
   - Identify the package manager from `packageManager` and lockfiles.
   - Find Oxlint configuration (`oxlint.config.*`, `.oxlintrc*`, or a Vite+ config).
   - Check whether anti-slop files or rules already exist. Do not overwrite them without reviewing the diff.

2. Copy the bundled plugin from this skill. Run from the target repository:

   ```bash
   node <skill-directory>/scripts/install.mjs
   ```

   This creates `tools/oxlint/anti-slop/`. Pass another relative destination as the first argument when the repository has an established tooling layout. The script refuses to replace an existing destination; only use `--force` after backing up and reviewing existing files.

3. Install current compatible dependencies rather than trusting versions remembered by the agent:
   - If the repository already depends on `oxlint`, read its installed version from the package manager or lockfile and install `@oxlint/plugins` at exactly that version. Pin it exactly rather than by range so future upgrades move both packages together.
   - Only when the repository has no `oxlint` dependency, query `npm view oxlint version` and `npm view @oxlint/plugins version`, then install the same current version of both packages.
   - `oxlint` is a development dependency. The copied source imports `@oxlint/plugins`, so install it as a development dependency for a local-only plugin.
   - Do not replace the package manager or rewrite unrelated dependency ranges.

4. Register the generic plugin, configure ignores, and enable all generic rules. For `oxlint.config.ts` or `.oxlintrc.json`, merge these fields with the existing configuration:

   ```ts
   ignorePatterns: [
     ".agent/**",
     ".agents/**",
     ".claude/**",
     ".codex/**",
     ".continue/**",
     ".cursor/**",
     ".gemini/**",
     ".opencode/**",
     ".pi/**",
     ".roo/**",
     ".windsurf/**",
     "tools/oxlint/anti-slop/**",
   ],
   jsPlugins: [
     { name: "anti-slop", specifier: "./tools/oxlint/anti-slop/index.ts" },
   ],
   ```

   Keep every existing ignore. Adjust the final pattern when the plugin was copied elsewhere. Inspect the repository for other project-local agent tooling directories and add them rather than linting installed skills, hooks, or generated agent configuration as application source. Do not broadly ignore all dot-directories, because some repositories keep owned source or checks in them.

   For Vite+, add these fields to `lint.ignorePatterns` and `lint.jsPlugins`. Also merge the same patterns into `fmt.ignorePatterns` so `vp check` does not reformat installed agent assets or the vendored plugin. Merge existing entries instead of replacing them.

   Enable these rules at `"error"`:

   ```json
   {
     "anti-slop/no-chained-type-assertions": "error",
     "anti-slop/no-comments": "error",
     "anti-slop/no-conditional-empty-object-spread": "error",
     "anti-slop/no-known-value-widening": "error",
     "anti-slop/no-module-mocking": "error",
     "anti-slop/no-object-parameters": "error",
     "anti-slop/no-reflect-apply": "error",
     "anti-slop/no-reflect-get": "error",
     "anti-slop/no-runtime-typeof": "error",
     "anti-slop/no-shape-in-symbol-names": "error",
     "anti-slop/no-unknown-parameters": "error",
     "anti-slop/no-unknown-returns": "error",
     "anti-slop/no-unknown-type-aliases": "error",
     "anti-slop/no-unsafe-dictionary-type": "error",
     "anti-slop/no-widen-then-assert": "error",
     "anti-slop/require-safety-comment-for-type-assertion": "error"
   }
   ```

   `no-comments` rejects every comment except tool directives, doc comments on exported API, a leading licence header, a safety marker that sits before a type assertion, and comments that match its `allow` option (by default a link). Resolve each finding by reading it: delete a comment that repeats the code, rename or extract when it explains what the code does, turn a constraint into a type, a test or a lint rule, and fix the cause when it excuses a workaround. Its delete suggestion is for comments you have read; do not apply it to a whole repository unread. Do not add a link to keep a comment that is not about something outside the code. When the repository cites decisions by an id such as `ADR-0157`, add that pattern to `allow`:

   ```json
   { "anti-slop/no-comments": ["error", { "allow": ["https?://\\S", "ADR-\\d+"] }] }
   ```

   Also enable the complexity baseline. These are Oxlint's built-in ESLint rules, so they need no plugin; they cap the size and branching of a unit rather than its types:

   ```json
   {
     "complexity": ["error", { "max": 10 }],
     "max-depth": ["error", { "max": 4 }],
     "max-nested-callbacks": ["error", { "max": 3 }],
     "max-params": ["error", { "max": 4 }],
     "max-lines-per-function": ["error", { "max": 80, "skipBlankLines": true, "skipComments": true }],
     "max-lines": ["error", { "max": 400, "skipBlankLines": true, "skipComments": true }]
   }
   ```

   Test files are excluded from `max-lines-per-function` and `max-nested-callbacks` only: a `describe` block is one function by design. Add an override that matches the repository's test layout, for example:

   ```json
   "overrides": [
     {
       "files": ["**/*.test.*", "**/*.spec.*", "test/**", "tests/**"],
       "rules": { "max-lines-per-function": "off", "max-nested-callbacks": "off" }
     }
   ]
   ```

   Keep the thresholds. `complexity` 10 is McCabe's original limit — ESLint's default of 20 lets a function hold two of those. `max-depth` 4 and `max-nested-callbacks` 3 stop the arrow-shaped code that hides early returns. `max-params` 4 is where a signature stops being readable at the call site — resolve it with a named owner type, not an anonymous options bag, because `no-object-parameters` rejects those. `max-lines-per-function` 80 and `max-lines` 400 count code only, so comments and blank lines never force a split. A finding is a unit to split, not a threshold to raise; raise one only when the user says so.

   If the repository declares `react` in a package manifest, also keep effects and timers inside a small set of shared hooks. Both need judgment to use well, so product code gets them only through named hooks. This uses built-in rules and needs no plugin. Name the repository's real hooks directories in `excludeFiles`, and make each message say what to use instead:

   ```json
   "overrides": [
     {
       "files": ["src/**/*.ts", "src/**/*.tsx"],
       "excludeFiles": ["src/hooks/**"],
       "rules": {
         "no-restricted-imports": ["error", { "paths": [
           { "name": "react", "importNames": ["useEffect", "useLayoutEffect"], "message": "Effects live in src/hooks. Use a shared hook from there, or derive the value during render." }
         ] }],
         "no-restricted-properties": ["error",
           { "object": "React", "property": "useEffect", "message": "Effects live in src/hooks." },
           { "object": "React", "property": "useLayoutEffect", "message": "Effects live in src/hooks." }
         ],
         "no-restricted-globals": ["error", { "checkGlobalObject": true, "globals": [
           { "name": "setTimeout", "message": "Timers live in src/hooks. Use a shared hook from there." },
           { "name": "setInterval", "message": "Timers live in src/hooks. Use a shared hook from there." },
           { "name": "requestAnimationFrame", "message": "Timers live in src/hooks. Use a shared hook from there." },
           { "name": "requestIdleCallback", "message": "Timers live in src/hooks. Use a shared hook from there." }
         ] }]
       }
     }
   ]
   ```

   Scope `files` to interface code; a server's retry timer is not what this is for. `checkGlobalObject` also rejects `window.setTimeout` and the same call on `globalThis` or `self`. A namespace import of `react` is rejected in these files too, so use named imports. Resolve a finding by deleting an effect that only derives state or reacts to an event, or by replacing it with a hook that several components share. Do not move one effect into its own hook file to pass the rule, and do not add files to `excludeFiles` one by one.

   If the repository declares `effect` in a package manifest, or the user explicitly requests Effect rules, also register the opt-in Effect plugin:

   ```ts
   jsPlugins: [
     {
       name: "anti-slop-effect",
       specifier: "./tools/oxlint/anti-slop/effect/index.ts",
     },
   ],
   rules: {
     "anti-slop-effect/no-service-constructor-imports": "error",
   },
   ```

   Merge these entries with the generic plugin configuration rather than replacing it. Do not enable the Effect plugin merely because Effect appears transitively in a lockfile; require a direct package-manifest dependency or an explicit user request. The rule covers relative project imports. Report package-alias imports as a current limitation rather than pretending they are enforced.

5. Run the repository's lint command and typecheck. For Vite+, run the repository's full `vp check` command after adding both lint and format ignores. If findings appear in owned project source, report them and fix them only when the user asked for migration/cleanup. Do not suppress rules, weaken rule severity, add unsafe casts, or mechanically launder types to make lint pass.

6. Review the final diff and clearly report:
   - copied path,
   - dependency versions installed,
   - configuration changed,
   - checks run and any remaining findings.

## Migration guidance

When replacing an older local copy, compare its rules and diagnostics before overwriting. Keep project-specific rules in their own plugin. The default anti-slop plugin is intentionally generic; framework-specific policy belongs in an explicit opt-in group such as `anti-slop-effect`. Prefer inference, `as const`, `satisfies`, named owner contracts, and boundary parsing when resolving findings.
