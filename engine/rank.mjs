// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

export function scoreOf(item) {
  const score = item?.score || {};
  return 0.3 * Number(score.new) + 0.4 * Number(score.important) + 0.3 * Number(score.relevant);
}

export function weightsFromInterest(text) {
  const weights = {};
  if (typeof text !== "string") return weights;
  for (const line of text.split(/\r?\n/)) {
    const match = /^weight:([a-z]+):([0-9]+(?:\.[0-9]+)?)$/.exec(line.trim());
    if (!match) continue;
    weights[match[1]] = Number(match[2]);
  }
  return weights;
}

export function applyInterest(post, weights) {
  const extra = Number(weights?.[post.topic] || 0);
  const relevant = Math.max(0, Math.min(10, Number(post.score?.relevant || 0) + extra));
  return { ...post, score: { ...post.score, relevant } };
}

export function rankPosts(posts, { limit = 10, perAuthor = 2, weights = {} } = {}) {
  const adjusted = (posts || []).map((post) => applyInterest(post, weights));
  const sorted = [...adjusted].sort((a, b) => {
    const diff = scoreOf(b) - scoreOf(a);
    if (diff !== 0) return diff;
    return Date.parse(b.postedAt || 0) - Date.parse(a.postedAt || 0);
  });
  const counts = new Map();
  const picked = [];
  for (const post of sorted) {
    const count = counts.get(post.author) || 0;
    if (count >= perAuthor) continue;
    counts.set(post.author, count + 1);
    picked.push(post);
    if (picked.length >= limit) break;
  }
  return picked.map((post, index) => ({ ...post, rank: index + 1 }));
}
