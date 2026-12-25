// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { collectFromSearch, formatCounts } from "./collect.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("dry run prints only counts from the recorded search", () => {
  const result = spawnSync(process.execPath, ["engine/collect.mjs", "--dry-run"], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(result.status, 0);
  assert.equal(result.stderr, "");
  assert.match(result.stdout, /^posts \d+\naccounts \d+\nsearches \d+\n$/);
  assert.equal(result.stdout, "posts 5\naccounts 4\nsearches 4\n");
});

test("a stored post body is refused and is not counted", () => {
  assert.throws(() => collectFromSearch({ posts: [{ postId: "1", text: "secret body" }] }), /post body/);
});

test("count text has no link and no body", () => {
  const line = formatCounts({ posts: 2, accounts: 1, searches: 1 });
  assert.equal(line.includes("http"), false);
  assert.equal(line.split("\n").filter(Boolean).length, 3);
});
