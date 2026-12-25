// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const MAX_POSTS = 300;
const FORBIDDEN = new Set(["text", "full_text", "fullText", "tweetText", "postText", "postBody"]);

export function assertIdsOnly(posts) {
  for (const post of posts) {
    for (const key of Object.keys(post || {})) {
      if (FORBIDDEN.has(key)) throw new Error("refusing a stored post body field");
    }
  }
}

export function collectFromSearch(payload, { maxPosts = MAX_POSTS } = {}) {
  const posts = Array.isArray(payload?.posts) ? payload.posts.slice(0, maxPosts) : [];
  assertIdsOnly(posts);
  const accounts = new Set(posts.map((post) => post.author).filter(Boolean));
  const searches = new Set(posts.map((post) => post.search).filter(Boolean));
  return { posts: posts.length, accounts: accounts.size, searches: searches.size, records: posts };
}

export function formatCounts(counts) {
  return `posts ${counts.posts}\naccounts ${counts.accounts}\nsearches ${counts.searches}\n`;
}

async function main() {
  if (!process.argv.includes("--dry-run")) {
    process.stderr.write("pass --dry-run with the recorded search file\n");
    process.exitCode = 2;
    return;
  }
  const here = path.dirname(fileURLToPath(import.meta.url));
  const fixture = path.join(here, "fixtures", "grok-x-search.json");
  const payload = JSON.parse(await readFile(fixture, "utf8"));
  if (payload.source !== "grok-search-of-x") {
    process.stderr.write("recorded search source mismatch\n");
    process.exitCode = 2;
    return;
  }
  process.stdout.write(formatCounts(collectFromSearch(payload)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
