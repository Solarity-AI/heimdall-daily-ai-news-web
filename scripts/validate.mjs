// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateDay } from "../engine/validate.mjs";
import { openSources } from "../engine/write.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const daysDir = path.join(root, "docs", "data", "days");
const extra = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
const names = extra.length ? extra : (await readdir(daysDir)).filter((name) => name.endsWith(".json")).sort().map((name) => path.join(daysDir, name));
let failed = false;
const sources = new Set();
for (const file of names) {
  const day = JSON.parse(await readFile(file, "utf8"));
  for (const error of validateDay(day)) {
    failed = true;
    process.stderr.write(`${path.basename(file)}: ${error}\n`);
  }
  for (const item of day.items || []) if (item.source) sources.add(item.source);
}
if (!process.argv.includes("--offline")) {
  for (const error of await openSources([...sources].map((source) => ({ source })))) {
    failed = true;
    process.stderr.write(`${error}\n`);
  }
}
if (failed) process.exit(1);
process.stdout.write(`ok ${names.length} days\n`);
