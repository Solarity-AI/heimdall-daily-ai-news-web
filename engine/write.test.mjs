// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import assert from "node:assert/strict";
import { test } from "node:test";
import { openSources, writeFields } from "./write.mjs";

test("write keeps our own lines and rejects a quote over 10 words", () => {
  const item = writeFields({
    headline: "A measured result",
    what: "The maker published a number.",
    why: "A sourced number outranks an opinion.",
  });
  assert.equal(item.headline, "A measured result");
  assert.throws(() => writeFields({
    headline: "Fine",
    what: "\"one two three four five six seven eight nine ten eleven\"",
    why: "Short.",
  }), /quote/);
});

test("openSources reports a source that does not answer 200", async () => {
  const errors = await openSources(
    [{ source: "https://example.com/missing" }],
    async () => ({ ok: false, status: 404 }),
  );
  assert.deepEqual(errors, ["https://example.com/missing 404"]);
});
