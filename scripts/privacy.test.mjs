// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FORBIDDEN_KEYS = new Set(["text", "full_text", "fullText", "tweetText", "postText", "postBody"]);
const SKIP = new Set([".git", "node_modules"]);

async function files(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...await files(full));
    else found.push(full);
  }
  return found;
}

function walkKeys(value, hit) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const item of value) walkKeys(item, hit);
    return;
  }
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_KEYS.has(key)) hit.push(key);
    walkKeys(value[key], hit);
  }
}

test("day files and fixtures store ids only", async () => {
  const hit = [];
  for (const file of await files(root)) {
    if (!file.endsWith(".json")) continue;
    walkKeys(JSON.parse(await readFile(file, "utf8")), hit);
  }
  assert.deepEqual(hit, []);
});

test("private interest lines are not in the repo", async () => {
  const interest = path.join(os.homedir(), "rd-3308", "private", "ai-news-interest.md");
  let lines = [];
  try {
    lines = (await readFile(interest, "utf8")).split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length >= 16);
  } catch {
    lines = [];
  }
  const blobs = [];
  for (const file of await files(root)) {
    if (/\.(png|woff2|jpg)$/i.test(file)) continue;
    blobs.push(await readFile(file, "utf8"));
  }
  const repo = blobs.join("\n");
  const leaked = lines.filter((line) => repo.includes(line));
  assert.equal(leaked.length, 0);
});

test("account and machine names are not in the repo", async () => {
  const banned = ["Kro" + "nos", "Tri" + "dent", "Char" + "iot", "Anci" + "le", "Ae" + "gis", "atatur" + "han21"];
  const blobs = [];
  for (const file of await files(root)) {
    if (/\.(png|woff2|jpg)$/i.test(file)) continue;
    blobs.push(await readFile(file, "utf8"));
  }
  const repo = blobs.join("\n");
  const found = banned.filter((word) => repo.includes(word));
  assert.deepEqual(found, []);
});
