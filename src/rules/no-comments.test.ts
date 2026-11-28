import { RuleTester } from "oxlint/plugins-dev";

import { noCommentsRule } from "./no-comments.ts";

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });
const error = { messageId: "comment" };
const deleted = (output: string) => ({
  messageId: "comment",
  suggestions: [{ messageId: "deleteComment", output }],
});

tester.run("anti-slop/no-comments", noCommentsRule, {
  valid: [
    "const count = 1;",
    "// eslint-disable-next-line no-console\nconsole.log(1);",
    "// oxlint-disable-next-line no-console\nconsole.log(1);",
    "// @ts-expect-error The fixture has the wrong type on purpose.\nconst count: string = 1;",
    '/// <reference types="node" />\nconst count = 1;',
    "/** @jsxImportSource preact */\nconst count = 1;",
    "const made = /* @__PURE__ */ make();",
    'const page = import(/* webpackChunkName: "page" */ "./page");',
    "/* global window, document */\nconst count = 1;",
    "/* Copyright 2026 Example. Licensed under MIT. */\nconst count = 1;",
    "#!/usr/bin/env node\n// SPDX-License-Identifier: MIT\nconst count = 1;",
    "/** Parses a user id. */\nexport function parse() {}",
    "/** The plugin. */\nexport default {};",
    "/** The plugin. */\nconst plugin = {};\nexport default plugin;",
    "/** Parses a user id. */\nfunction parse() {}\nexport { parse };",
    "export interface User {\n  /** Stable across renames. */\n  id: string;\n}",
    "export class Runner {\n  /** Runs once. */\n  run() {}\n}",
    "// Copyright 2026 Example.\n// SPDX-License-Identifier: MIT\nconst count = 1;",
    "/**\n * @jest-environment jsdom\n */\nconst count = 1;",
    '/* eslint "no-console": "off" */\nconsole.log(1);',
    "// prettier-ignore\nconst grid = [1, 0, 0, 1];",
    "/* MIT License */\nconst count = 1;",
    "export const Status = Object.freeze({\n  /** Waiting for a worker. */\n  Pending: 0,\n});",
    "// deno-lint-ignore no-explicit-any -- The SDK doesn't publish types.\nconst result: any = load();",
    "export function load(options: {\n  /** Milliseconds before giving up. */\n  timeout: number;\n}) {}",
    "export const api = {\n  /** Returns the current status. */\n  status() {\n    return 1;\n  },\n};",
    "// SAFETY: The parser checked the brand.\nconst id = value as UserId;",
    "// Safari drops this event: https://bugs.webkit.org/show_bug.cgi?id=1\nconst count = 1;",
    {
      code: "// ADR-0157 fixes the time zone.\nconst count = 1;",
      options: [{ allow: [String.raw`ADR-\d+`] }],
    },
    {
      code: "// INVARIANT: The parser checked the brand.\nconst id = value as UserId;",
      options: [{ markers: ["INVARIANT"] }],
    },
  ],
  invalid: [
    { code: "// Set the count.\nconst count = 1;", errors: [deleted("const count = 1;")] },
    { code: "const count = 1; // one", errors: [deleted("const count = 1;")] },
    { code: "const count = /* one */ 1;", errors: [deleted("const count =  1;")] },
    {
      code: "function run() {\n  // Start here.\n  start();\n}",
      errors: [deleted("function run() {\n  start();\n}")],
    },
    { code: "// const old = 1;\nconst count = 1;", errors: [error] },
    { code: "// TODO: handle the empty list\nconst count = 1;", errors: [error] },
    {
      code: "// HACK: wait until the store settles\nsetTimeout(run, 50);",
      errors: [error],
    },
    { code: "/** A helper. */\nfunction helper() {}", errors: [error] },
    {
      code: "export function run() {\n  /** A local. */\n  const count = 1;\n  return count;\n}",
      errors: [error],
    },
    { code: "interface User {\n  /** Stable across renames. */\n  id: string;\n}", errors: [error] },
    { code: "/* Parses a user id. */\nexport function parse() {}", errors: [error] },
    { code: "// eslint complains here for no reason\nconst count = 1;", errors: [error] },
    { code: "// global state is shared here\nconst count = 1;", errors: [error] },
    { code: "const count = 1;\n// Copyright notice moved here\nconst other = 2;", errors: [error] },
    {
      code: "/* Copyright 2026 Example. */\n// Set the count.\nconst count = 1;",
      errors: [error],
    },
    {
      code: "// TODO: check the license before shipping\nconst count = 1;",
      errors: [error],
    },
    {
      code: "// prettier-ignore is here because the formatter breaks this layout.\nconst count = 1;",
      errors: [error],
    },
    {
      code: "export function run() {\n  interface Internal {\n    /** A local member. */\n    id: string;\n  }\n}",
      errors: [error],
    },
    {
      code: "export const client = createClient({\n  /** Try again once. */\n  retries: 1,\n});",
      errors: [error],
    },
    {
      code: "export const make = () => ({\n  /** A value built per call. */\n  count: 1,\n});",
      errors: [error],
    },
    {
      code: "// Copyright 2026 Example\n// SAFETY: The value is validated.\nconst count = 1;",
      errors: [{ messageId: "unattachedMarker" }],
    },
    {
      code: "// SAFETY: https://example.com/why\nconst count = 1;",
      errors: [{ messageId: "unattachedMarker" }],
    },
    {
      code: "// SAFETY: There is nothing to justify here.\nconst count = 1;",
      errors: [{ messageId: "unattachedMarker" }],
    },
    {
      code: "// SAFETY: This marker is not configured.\nconst id = value as UserId;",
      options: [{ markers: ["INVARIANT"] }],
      errors: [error],
    },
    {
      code: "// See https://example.com/why\nconst count = 1;",
      options: [{ allow: [] }],
      errors: [error],
    },
  ],
});
