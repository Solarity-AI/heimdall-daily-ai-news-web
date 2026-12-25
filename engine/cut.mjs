// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

export function cutPosts(posts) {
  const seenPost = new Set();
  const seenSource = new Set();
  const seenQuote = new Set();
  const kept = [];
  for (const post of posts || []) {
    if (!post || post.reply || post.repost || post.ad || post.giveaway) continue;
    if (!post.source) continue;
    if (!post.postId || seenPost.has(post.postId)) continue;
    if (post.quotedId && seenQuote.has(post.quotedId)) continue;
    if (seenSource.has(post.source)) continue;
    seenPost.add(post.postId);
    seenSource.add(post.source);
    if (post.quotedId) seenQuote.add(post.quotedId);
    kept.push(post);
  }
  return kept;
}
