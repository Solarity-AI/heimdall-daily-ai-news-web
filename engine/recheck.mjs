// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

export function recheckDay(day, statusById) {
  const kept = [];
  let removed = Number(day?.removed || 0);
  for (const item of day?.items || []) {
    if (statusById?.[item.postId] === 404) {
      removed += 1;
      continue;
    }
    kept.push(item);
  }
  const next = {
    ...day,
    items: kept.map((item, index) => ({ ...item, rank: index + 1 })),
    removed,
  };
  if (next.items.length < 10) {
    next.shortDay = next.shortDay || "Posts removed after the free delete check.";
  }
  return next;
}
