// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import assert from "node:assert/strict";
import { test } from "node:test";
import { rankPosts, weightsFromInterest } from "./rank.mjs";

function item(author, important, postedAt, topic = "tools") {
  return {
    author,
    postedAt,
    topic,
    score: { new: 5, important, relevant: 5 },
    postId: `${author}-${postedAt}`,
  };
}

test("higher weight on important ranks first, and a tie goes to the newer post", () => {
  const ranked = rankPosts([
    item("ada", 5, "2026-12-24T01:00:00-06:00"),
    item("bea", 9, "2026-12-24T02:00:00-06:00"),
    item("cy", 5, "2026-12-24T03:00:00-06:00"),
  ]);
  assert.deepEqual(ranked.map((row) => row.author), ["bea", "cy", "ada"]);
  assert.deepEqual(ranked.map((row) => row.rank), [1, 2, 3]);
});

test("at most two items from one account are kept", () => {
  const ranked = rankPosts([
    item("ada", 10, "2026-12-24T03:00:00-06:00"),
    item("ada", 9, "2026-12-24T02:00:00-06:00"),
    item("ada", 8, "2026-12-24T01:00:00-06:00"),
    item("bea", 1, "2026-12-24T01:00:00-06:00"),
  ]);
  assert.equal(ranked.filter((row) => row.author === "ada").length, 2);
  assert.equal(ranked.at(-1).author, "bea");
});

test("interest weights change a topic score and never copy file words", () => {
  const secret = "PRIVATE-GOAL-ALPHA stays out";
  const weights = weightsFromInterest(`${secret}\nweight:agents:2\n`);
  const ranked = rankPosts([
    item("ada", 5, "2026-12-24T01:00:00-06:00", "tools"),
    item("bea", 5, "2026-12-24T01:00:00-06:00", "agents"),
  ], { weights });
  assert.equal(ranked[0].author, "bea");
  assert.equal(JSON.stringify(ranked).includes(secret), false);
  assert.equal(JSON.stringify(weights).includes("PRIVATE"), false);
});
