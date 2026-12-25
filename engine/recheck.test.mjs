// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import assert from "node:assert/strict";
import { test } from "node:test";
import { recheckDay } from "./recheck.mjs";

test("a 404 drops that item and records the removed count", () => {
  const day = {
    date: "2026-12-24",
    items: [
      { rank: 1, postId: "10", author: "ada" },
      { rank: 2, postId: "11", author: "bea" },
    ],
  };
  const next = recheckDay(day, { "11": 404, "10": 200 });
  assert.equal(next.removed, 1);
  assert.deepEqual(next.items.map((item) => item.postId), ["10"]);
  assert.equal(next.items[0].rank, 1);
  assert.match(next.shortDay, /removed/);
});
