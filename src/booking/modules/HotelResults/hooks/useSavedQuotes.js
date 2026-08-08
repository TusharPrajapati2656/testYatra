import { useState, useEffect, useCallback, useMemo } from "react";
import * as storage from "../services/quoteStorage";
import {
  buildQuotePayload,
  filterQuotes,
  sortQuotes,
  shareQuoteViaWhatsApp,
  MAX_QUOTE_HOTELS,
} from "../utils/quoteHelpers";

/**
 * CRUD + search/filter/sort for agent saved quotes.
 */
export function useSavedQuotes({ autoLoad = true } = {}) {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(autoLoad);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortKey, setSortKey] = useState("newest");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const list = await storage.listQuotes();
      setQuotes(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error(err);
      setError("Failed to load saved quotes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoLoad) refresh();
  }, [autoLoad, refresh]);

  const filtered = useMemo(
    () => sortQuotes(filterQuotes(quotes, { query, status: statusFilter }), sortKey),
    [quotes, query, statusFilter, sortKey]
  );

  const saveNew = useCallback(async (draft) => {
    setSaving(true);
    setError("");
    try {
      const payload = buildQuotePayload(draft);
      if (!payload.hotels.length) throw new Error("Select at least one hotel.");
      if (payload.hotels.length > MAX_QUOTE_HOTELS) {
        throw new Error(`Maximum ${MAX_QUOTE_HOTELS} hotels per quote.`);
      }
      const saved = await storage.createQuote(payload);
      setQuotes((prev) => [saved, ...prev.filter((q) => q.id !== saved.id)]);
      return saved;
    } catch (err) {
      setError(err.message || "Failed to save quote.");
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const update = useCallback(async (id, draft) => {
    setSaving(true);
    setError("");
    try {
      const payload = buildQuotePayload({ ...draft, existingId: id });
      payload.createdAt = draft.createdAt || payload.createdAt;
      payload.updatedAt = new Date().toISOString();
      const saved = await storage.updateQuote(id, payload);
      setQuotes((prev) => prev.map((q) => (q.id === id ? saved : q)));
      return saved;
    } catch (err) {
      setError(err.message || "Failed to update quote.");
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const remove = useCallback(async (id) => {
    setError("");
    try {
      await storage.deleteQuote(id);
      setQuotes((prev) => prev.filter((q) => q.id !== id));
      return true;
    } catch (err) {
      setError(err.message || "Failed to delete quote.");
      throw err;
    }
  }, []);

  const duplicate = useCallback(async (id) => {
    setSaving(true);
    setError("");
    try {
      const copy = await storage.duplicateQuote(id);
      setQuotes((prev) => [copy, ...prev]);
      return copy;
    } catch (err) {
      setError(err.message || "Failed to duplicate quote.");
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const markShared = useCallback(
    async (quote) => {
      shareQuoteViaWhatsApp(quote);
      const patch = {
        ...quote,
        status: quote.status === "booked" ? quote.status : "shared",
        sharedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const saved = await storage.updateQuote(quote.id, patch);
      setQuotes((prev) => prev.map((q) => (q.id === quote.id ? saved : q)));
      return saved;
    },
    []
  );

  const markBooked = useCallback(async (id) => {
    const target = quotes.find((q) => q.id === id);
    if (!target) return null;
    const patch = {
      ...target,
      status: "booked",
      updatedAt: new Date().toISOString(),
    };
    const saved = await storage.updateQuote(id, patch);
    setQuotes((prev) => prev.map((q) => (q.id === id ? saved : q)));
    return saved;
  }, [quotes]);

  return {
    quotes,
    filtered,
    loading,
    saving,
    error,
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    sortKey,
    setSortKey,
    refresh,
    saveNew,
    update,
    remove,
    duplicate,
    markShared,
    markBooked,
  };
}

export default useSavedQuotes;
