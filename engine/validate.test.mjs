// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import assert from "node:assert/strict";
import { test } from "node:test";
import { TOPICS, validateDay } from "./validate.mjs";

const AUTHORS = ["ada", "bea", "cy", "dee", "eve", "fay", "gus", "hal", "ivy", "jo"];

function items(count, edit) {
  return Array.from({ length: count }, (_, index) => {
    const author = AUTHORS[index % AUTHORS.length];
    const postId = String(1000 + index);
    const item = {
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
    return edit ? edit(item, index) : item;
  });
}

function day(count = 10, extra = {}, edit) {
  return { date: "2026-12-24", generatedAt: "2026-12-24T05:40:00-06:00", items: items(count, edit), ...extra };
}

test("a full day passes", () => {
  assert.deepEqual(validateDay(day()), []);
});

test("fewer than 10 items need a shortDay reason", () => {
  assert.equal(validateDay(day(9)).some((error) => error.includes("shortDay")), true);
  assert.deepEqual(validateDay(day(9, { shortDay: "Only 9 sourced posts." })), []);
});

test("duplicate ids, old posts, long headlines, a third item, and a bad topic fail", () => {
  assert.equal(validateDay(day(10, {}, (item, index) => index === 1 ? { ...item, postId: "1000", url: "https://x.com/bea/status/1000" } : item)).some((error) => error.includes("duplicate")), true);
  assert.equal(validateDay(day(10, {}, (item, index) => index === 0 ? { ...item, postedAt: "2026-12-22T05:40:00-06:00" } : item)).some((error) => error.includes("24 hours")), true);
  assert.equal(validateDay(day(10, {}, (item, index) => index === 0 ? { ...item, headline: "x".repeat(91) } : item)).some((error) => error.includes("headline")), true);
  const crowded = items(10);
  crowded[2] = { ...crowded[2], author: "ada", url: "https://x.com/ada/status/1002" };
  crowded[3] = { ...crowded[3], author: "ada", url: "https://x.com/ada/status/1003" };
  assert.equal(validateDay({ ...day(), items: crowded }).some((error) => error.includes("more than 2")), true);
  assert.equal(validateDay(day(10, {}, (item, index) => index === 0 ? { ...item, topic: "sports" } : item)).some((error) => error.includes("topic")), true);
});
