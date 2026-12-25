// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

const QUOTE = /["“]([^"”]+)["”]/g;

export function quoteTooLong(value) {
  const text = String(value ?? "");
  for (const match of text.matchAll(QUOTE)) {
    const words = match[1].trim().split(/\s+/).filter(Boolean);
    if (words.length > 10) return true;
  }
  return false;
}

export function fitText(value, max) {
  const text = String(value ?? "").trim();
  if (!text) throw new Error("empty text");
  if ([...text].length > max) throw new Error("text is too long");
  if (quoteTooLong(text)) throw new Error("quote is longer than 10 words");
  return text;
}

export function writeFields(item) {
  return {
    ...item,
    headline: fitText(item.headline, 90),
    what: fitText(item.what, 200),
    why: fitText(item.why, 200),
  };
}

export async function openSources(items, fetchImpl = globalThis.fetch) {
  const errors = [];
  const jobs = items.map(async (item) => {
    const source = item.source;
    try {
      const response = await fetchImpl(source, {
        method: "GET",
        redirect: "follow",
        signal: AbortSignal.timeout(20000),
        headers: { "user-agent": "HeimdallLinkCheck/1.0" },
      });
      if (!response.ok) errors.push(`${source} ${response.status}`);
    } catch (error) {
      errors.push(`${source} ${error.message}`);
    }
  });
  await Promise.all(jobs);
  return errors;
}
