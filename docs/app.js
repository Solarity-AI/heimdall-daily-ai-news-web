// SPDX-FileCopyrightText: 2026 Solarity AI LLC <https://solarityai.com>
// SPDX-License-Identifier: LicenseRef-Solarity-AI-Use

export const TOPICS = ["models", "agents", "coding", "research", "tools", "business", "policy", "hardware"];
export const PAGE_SIZE = 10;

export function finalScore(score = {}) {
  return 0.3 * Number(score.new) + 0.4 * Number(score.important) + 0.3 * Number(score.relevant);
}

export function countLabel(shown, total) {
  return `${shown} of ${total}`;
}

export function filterItems(items, { q = "", topic = "all" } = {}) {
  const query = q.trim().toLowerCase();
  return items.filter((item) => {
    if (topic !== "all" && item.topic !== topic) return false;
    if (!query) return true;
    const hay = `${item.headline} ${item.what} ${item.why} ${item.author} ${item.topic}`.toLowerCase();
    return hay.includes(query);
  });
}

export function sortItems(items, sort) {
  const copy = [...items];
  if (sort === "score") {
    copy.sort((a, b) => finalScore(b.score) - finalScore(a.score) || Date.parse(b.postedAt) - Date.parse(a.postedAt));
    return copy;
  }
  copy.sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt));
  return copy;
}

export function formatWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Chicago",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function loadPost(host, item) {
  host.replaceChildren();
  host.append(el("p", "note", "X sets its own cookies when this post loads."));
  const block = document.createElement("blockquote");
  block.className = "twitter-tweet";
  const link = el("a", "", "Post on X");
  link.href = item.url;
  block.append(link);
  host.append(block);
  if (!document.querySelector("script[data-x-widgets]")) {
    const script = document.createElement("script");
    script.src = "https://platform.x.com/widgets.js";
    script.async = true;
    script.dataset.xWidgets = "1";
    document.body.append(script);
    return;
  }
  if (window.twttr && window.twttr.widgets) window.twttr.widgets.load(host);
}

function card(item, summaries) {
  const details = document.createElement("details");
  details.className = "card";
  const summary = document.createElement("summary");
  summary.append(
    el("span", "rank", String(item.rank)),
    el("span", "headline", item.headline),
    el("span", "chip", item.topic),
    el("span", "when", formatWhen(item.postedAt)),
    el("span", "account", `@${item.author}`),
  );
  const body = el("div", "card-body");
  if (summaries) {
    body.append(el("p", "what", item.what), el("p", "why", item.why));
  }
  const source = el("a", "source", "Primary source");
  source.href = item.source;
  source.rel = "noreferrer";
  const button = el("button", "show-post", "Show the post");
  button.type = "button";
  const host = el("div", "embed");
  button.addEventListener("click", () => loadPost(host, item));
  body.append(source, button, host);
  details.append(summary, body);
  return details;
}

async function summariesOn() {
  const params = new URLSearchParams(location.search);
  if (params.get("summaries") === "off") return false;
  try {
    const response = await fetch("data/site.json");
    const site = await response.json();
    return site.summaries !== false;
  } catch {
    return true;
  }
}

async function readJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} ${response.status}`);
  return response.json();
}

function renderCards(host, items, summaries) {
  host.replaceChildren();
  if (!items.length) {
    host.append(el("p", "empty", "No items match. Clear the search to see the full list."));
    return;
  }
  for (const item of items) host.append(card(item, summaries));
}

async function bootToday(root, summaries) {
  const index = await readJson("data/index.json");
  const newest = index.days[0];
  const day = await readJson(`data/days/${newest.date}.json`);
  root.append(el("p", "meta", newest.date));
  const list = el("div", "list");
  root.append(list);
  renderCards(list, day.items, summaries);
}

async function bootDay(root, summaries) {
  const params = new URLSearchParams(location.search);
  const date = params.get("d");
  if (!date) {
    root.append(el("p", "empty", "Pick a day from the archive."));
    return;
  }
  const day = await readJson(`data/days/${date}.json`);
  root.append(el("h2", "day-title", date));
  const list = el("div", "list");
  root.append(list);
  renderCards(list, day.items, summaries);
}

async function bootArchive(root, summaries) {
  const index = await readJson("data/index.json");
  const days = await Promise.all(index.days.map((day) => readJson(`data/days/${day.date}.json`)));
  const all = days.flatMap((day) => day.items.map((item) => ({ ...item, date: day.date })));
  const params = new URLSearchParams(location.search);
  const state = {
    q: params.get("q") || "",
    topic: params.get("topic") || "all",
    sort: params.get("sort") || "date",
    shown: PAGE_SIZE,
  };
  const bar = el("form", "filters");
  bar.setAttribute("role", "search");
  const q = document.createElement("input");
  q.type = "search";
  q.name = "q";
  q.value = state.q;
  q.setAttribute("aria-label", "Search items");
  const topic = document.createElement("select");
  topic.name = "topic";
  topic.setAttribute("aria-label", "Topic");
  topic.append(new Option("All topics", "all"));
  for (const name of TOPICS) topic.append(new Option(name, name));
  topic.value = state.topic;
  const sort = document.createElement("select");
  sort.name = "sort";
  sort.setAttribute("aria-label", "Sort");
  sort.append(new Option("Newest", "date"), new Option("Score", "score"));
  sort.value = state.sort;
  const count = el("p", "count", "");
  const list = el("div", "list");
  const more = el("button", "more", "Show more");
  more.type = "button";
  bar.append(q, topic, sort);
  root.append(bar, count, list, more);

  function apply() {
    const filtered = sortItems(filterItems(all, state), state.sort);
    const visible = filtered.slice(0, state.shown);
    count.textContent = countLabel(visible.length, filtered.length);
    renderCards(list, visible, summaries);
    more.hidden = visible.length >= filtered.length;
    const next = new URLSearchParams();
    if (state.q) next.set("q", state.q);
    if (state.topic !== "all") next.set("topic", state.topic);
    if (state.sort !== "date") next.set("sort", state.sort);
    const query = next.toString();
    history.replaceState(null, "", query ? `?${query}` : location.pathname);
  }

  q.addEventListener("input", () => {
    state.q = q.value;
    state.shown = PAGE_SIZE;
    apply();
  });
  topic.addEventListener("change", () => {
    state.topic = topic.value;
    state.shown = PAGE_SIZE;
    apply();
  });
  sort.addEventListener("change", () => {
    state.sort = sort.value;
    state.shown = PAGE_SIZE;
    apply();
  });
  more.addEventListener("click", () => {
    state.shown += PAGE_SIZE;
    apply();
  });
  bar.addEventListener("submit", (event) => event.preventDefault());
  apply();
}

async function boot() {
  const root = document.querySelector("[data-page]");
  if (!root) return;
  const summaries = await summariesOn();
  const page = root.dataset.page;
  try {
    if (page === "today") await bootToday(root, summaries);
    else if (page === "day") await bootDay(root, summaries);
    else if (page === "archive") await bootArchive(root, summaries);
  } catch (error) {
    root.append(el("p", "empty", "This page could not load the day list."));
  }
}

if (typeof document !== "undefined") boot();
