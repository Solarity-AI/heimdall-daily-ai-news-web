// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import assert from "node:assert/strict";
import { test } from "node:test";
import { cutPosts } from "./cut.mjs";

const post = (over) => ({
  postId: "1",
  author: "ada",
  source: "https://example.com/a",
  ...over,
});

test("cut drops replies, ads, giveaways, reposts, and posts with no source", () => {
  const kept = cutPosts([
    post({ postId: "1" }),
    post({ postId: "2", reply: true, source: "https://example.com/b" }),
    post({ postId: "3", ad: true, source: "https://example.com/c" }),
    post({ postId: "4", giveaway: true, source: "https://example.com/d" }),
    post({ postId: "5", repost: true, source: "https://example.com/e" }),
    post({ postId: "6", source: "" }),
  ]);
  assert.deepEqual(kept.map((item) => item.postId), ["1"]);
});

test("cut drops a repeated source and a repeated quoted post", () => {
  const kept = cutPosts([
    post({ postId: "1", source: "https://example.com/a", quotedId: "q1" }),
    post({ postId: "2", source: "https://example.com/a" }),
    post({ postId: "3", source: "https://example.com/b", quotedId: "q1" }),
    post({ postId: "4", source: "https://example.com/c" }),
  ]);
  assert.deepEqual(kept.map((item) => item.postId), ["1", "4"]);
});
