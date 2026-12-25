// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import assert from "node:assert/strict";
import { test } from "node:test";
import { publishPlan } from "./publish.mjs";
import { TOPICS } from "./validate.mjs";

function fullDay() {
  const authors = ["ada", "bea", "cy", "dee", "eve", "fay", "gus", "hal", "ivy", "jo"];
  return {
    date: "2026-12-24",
    generatedAt: "2026-12-24T05:40:00-06:00",
    items: authors.map((author, index) => {
      const postId = String(2000 + index);
      return {
        rank: index + 1,
        postId,
        author,
        postedAt: "2026-12-23T12:00:00-06:00",
        url: `https://x.com/${author}/status/${postId}`,
        headline: `Headline ${index + 1}`,
        what: `What happened in item ${index + 1}.`,
        why: `Why item ${index + 1} matters.`,
        topic: TOPICS[index % TOPICS.length],
        source: `https://example.com/${index + 1}`,
        score: { new: 8, important: 8, relevant: 8 },
      };
    }),
  };
}

test("publish plan names one day commit and refuses an invalid day", () => {
  const plan = publishPlan(fullDay());
  assert.equal(plan.ok, true);
  assert.equal(plan.commitMessage, "Day 2026-12-24");
  assert.equal(plan.files[0].path, "docs/data/days/2026-12-24.json");
  const refused = publishPlan({ date: "2026-12-24", generatedAt: "2026-12-24T05:40:00-06:00", items: [] });
  assert.equal(refused.ok, false);
  assert.equal(refused.files, undefined);
});
