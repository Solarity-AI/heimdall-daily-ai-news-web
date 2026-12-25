// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import { quoteTooLong } from "./write.mjs";

export const TOPICS = Object.freeze([
  "models",
  "agents",
  "coding",
  "research",
  "tools",
  "business",
  "policy",
  "hardware",
]);

const DAY_MS = 24 * 60 * 60 * 1000;

function chars(value) {
  return [...String(value ?? "")].length;
}

function badLength(value, max) {
  const text = String(value ?? "");
  return text.trim() === "" || chars(text) > max || quoteTooLong(text);
}

export function validateDay(day) {
  const errors = [];
  if (!day || typeof day !== "object") return ["day is missing"];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day.date || "")) errors.push("date must be YYYY-MM-DD");
  const generated = Date.parse(day.generatedAt || "");
  if (Number.isNaN(generated)) errors.push("generatedAt must be a time");
  if (!Array.isArray(day.items)) return errors.concat("items must be a list");
  if (day.items.length > 10) errors.push("more than 10 items");
  if (day.items.length < 10 && !(typeof day.shortDay === "string" && day.shortDay.trim())) {
    errors.push("fewer than 10 items needs a shortDay reason");
  }
  const ids = new Set();
  const authors = new Map();
  day.items.forEach((item, index) => {
    const where = `item ${index + 1}`;
    if (!item || typeof item !== "object") {
      errors.push(`${where} is missing`);
      return;
    }
    if (item.rank !== index + 1) errors.push(`${where} rank must be ${index + 1}`);
    if (typeof item.postId !== "string" || !/^\d+$/.test(item.postId)) errors.push(`${where} postId must be digits`);
    else if (ids.has(item.postId)) errors.push(`${where} duplicate postId`);
    ids.add(item.postId);
    if (typeof item.author !== "string" || item.author.trim() === "") errors.push(`${where} author is missing`);
    else authors.set(item.author, (authors.get(item.author) || 0) + 1);
    const posted = Date.parse(item.postedAt || "");
    if (Number.isNaN(posted) || Number.isNaN(generated) || posted > generated || generated - posted > DAY_MS) {
      errors.push(`${where} postedAt must be within 24 hours before generatedAt`);
    }
    if (item.url !== `https://x.com/${item.author}/status/${item.postId}`) errors.push(`${where} url must be the post link`);
    if (badLength(item.headline, 90)) errors.push(`${where} headline must be 1 to 90 characters`);
    if (badLength(item.what, 200)) errors.push(`${where} what must be 1 to 200 characters`);
    if (badLength(item.why, 200)) errors.push(`${where} why must be 1 to 200 characters`);
    if (!TOPICS.includes(item.topic)) errors.push(`${where} topic is not in the list`);
    if (typeof item.source !== "string" || !/^https:\/\/\S+$/.test(item.source)) errors.push(`${where} source must be an https link`);
    const score = item.score || {};
    for (const key of ["new", "important", "relevant"]) {
      const n = score[key];
      if (typeof n !== "number" || Number.isNaN(n) || n < 0 || n > 10) errors.push(`${where} score.${key} must be from 0 to 10`);
    }
  });
  for (const [author, count] of authors) {
    if (count > 2) errors.push(`${author} has more than 2 items`);
  }
  return errors;
}
