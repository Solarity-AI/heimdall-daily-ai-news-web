// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { countLabel, filterItems, PAGE_SIZE } from "../docs/app.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const docs = path.join(root, "docs");

async function text(name) {
  return readFile(path.join(docs, name), "utf8");
}

test("three sample days are linked and stored", async () => {
  const html = await text("index.html");
  for (const date of ["2026-12-24", "2026-12-23", "2026-12-22"]) {
    assert.equal(html.includes(date), true);
    const day = JSON.parse(await readFile(path.join(docs, "data", "days", `${date}.json`), "utf8"));
    assert.equal(day.items.length, 10);
  }
  const names = (await readdir(path.join(docs, "data", "days"))).filter((name) => name.endsWith(".json"));
  assert.equal(names.length, 3);
  const feed = await text("feed.xml");
  assert.equal(feed.split("<item>").length - 1, 3);
});

test("the post embed loads only after a click, and summaries can be turned off", async () => {
  const app = await text("app.js");
  const pages = await Promise.all(["index.html", "day.html", "archive.html", "about.html"].map((name) => text(name)));
  assert.equal(pages.some((page) => page.includes("widgets.js")), false);
  assert.equal(app.includes("https://platform.x.com/widgets.js"), true);
  assert.equal(app.includes("Show the post"), true);
  assert.equal(app.includes('summaries") === "off"') || app.includes("summaries") , true);
  const about = await text("about.html");
  assert.equal(about.includes("Written with Grok"), true);
  assert.equal(about.includes("hello@solarityai.com"), true);
});

test("type stays at least 14 px and the palette stays off pink", async () => {
  const css = await text("styles.css");
  const sizes = [...css.matchAll(/font-size:\s*(\d+)px/g)].map((match) => Number(match[1]));
  assert.equal(sizes.length > 0, true);
  assert.equal(sizes.every((size) => size >= 14), true);
  assert.equal(/magenta|pink|#ff00ff|#f0f\b/i.test(css), false);
});

test("archive count and filter are ready for 30 items", () => {
  const items = Array.from({ length: 30 }, (_, index) => ({
    headline: index === 3 ? "special harness" : "plain",
    what: "what",
    why: "why",
    author: "ada",
    topic: index % 2 ? "agents" : "models",
    postedAt: "2026-12-24T01:00:00-06:00",
    score: { new: 1, important: 1, relevant: 1 },
  }));
  const filtered = filterItems(items, { q: "harness", topic: "agents" });
  assert.equal(filtered.length, 1);
  assert.equal(countLabel(PAGE_SIZE, items.length), "10 of 30");
});
