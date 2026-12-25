// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

import { validateDay } from "./validate.mjs";

export function publishPlan(day) {
  const errors = validateDay(day);
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    commitMessage: `Day ${day.date}`,
    files: [{ path: `docs/data/days/${day.date}.json`, body: day }],
  };
}
