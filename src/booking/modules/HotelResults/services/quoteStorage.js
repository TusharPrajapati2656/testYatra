/**
 * Quote persistence — API-first with localStorage fallback.
 * Keep this the only I/O boundary for saved quotes.
 */

const STORAGE_KEY = "yatra_b2b_saved_quotes_v1";
const API_BASE = "/api/agent/quotes";

async function tryApi(method, path = "", body) {
  try {
    const opts = {
      method,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "include",
    };
    if (body !== undefined) opts.body = JSON.stringify(body);
    const res = await fetch(`${API_BASE}${path}`, opts);
    if (!res.ok) throw new Error(`API ${res.status}`);
    if (res.status === 204) return null;
    return await res.json();
  } catch {
    return undefined; // signal fallback
  }
}

function readLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocal(quotes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes));
}

export async function listQuotes() {
  const api = await tryApi("GET");
  if (api !== undefined) {
    const list = Array.isArray(api) ? api : api?.quotes || [];
    writeLocal(list); // keep cache warm
    return list;
  }
  return readLocal();
}

export async function getQuote(id) {
  const api = await tryApi("GET", `/${encodeURIComponent(id)}`);
  if (api !== undefined) return api;
  return readLocal().find((q) => q.id === id) || null;
}

export async function createQuote(quote) {
  const api = await tryApi("POST", "", quote);
  if (api !== undefined) {
    const saved = api.quote || api;
    const all = readLocal();
    const next = [saved, ...all.filter((q) => q.id !== saved.id)];
    writeLocal(next);
    return saved;
  }
  const all = readLocal();
  writeLocal([quote, ...all]);
  return quote;
}

export async function updateQuote(id, patch) {
  const api = await tryApi("PUT", `/${encodeURIComponent(id)}`, patch);
  if (api !== undefined) {
    const saved = api.quote || api;
    const all = readLocal();
    writeLocal(all.map((q) => (q.id === id ? saved : q)));
    return saved;
  }
  const all = readLocal();
  const next = all.map((q) => (q.id === id ? { ...q, ...patch, id } : q));
  writeLocal(next);
  return next.find((q) => q.id === id) || null;
}

export async function deleteQuote(id) {
  await tryApi("DELETE", `/${encodeURIComponent(id)}`);
  writeLocal(readLocal().filter((q) => q.id !== id));
  return true;
}

export async function duplicateQuote(id) {
  const original = await getQuote(id);
  if (!original) throw new Error("Quote not found");
  const { generateQuoteId, defaultValidity } = await import("../utils/quoteHelpers");
  const now = new Date().toISOString();
  const copy = {
    ...original,
    id: generateQuoteId(),
    title: `${original.title || "Quote"} (Copy)`,
    status: "draft",
    createdAt: now,
    updatedAt: now,
    validUntil: defaultValidity(),
    sharedAt: null,
  };
  return createQuote(copy);
}
