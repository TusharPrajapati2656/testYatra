import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import { useSavedQuotes } from "../hooks/useSavedQuotes";
import QuoteCard from "../components/QuoteCard";
import QuotePreviewModal from "../components/QuotePreviewModal";
import { QUOTE_STATUSES, statusLabel } from "../utils/quoteHelpers";

import "../styles/savedQuotes.css";

/**
 * Dedicated Saved Quotes management page for B2B agents.
 * Route suggestion: /agent/saved-quotes or /hotel-saved-quotes
 */
export default function SavedQuotesPage() {
  const navigate = useNavigate();
  const {
    filtered,
    loading,
    error,
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    sortKey,
    setSortKey,
    refresh,
    remove,
    duplicate,
    markShared,
    markBooked,
  } = useSavedQuotes({ autoLoad: true });

  const [previewQuote, setPreviewQuote] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleEdit = useCallback(
    (quote) => {
      // Persist active quote for the search/results flow to reopen
      sessionStorage.setItem("yatra_active_quote", JSON.stringify(quote));
      navigate("/hotel-search-result", {
        state: {
          reopenQuote: quote,
          city: quote.searchDetails?.city,
          checkIn: quote.searchDetails?.checkIn,
          checkOut: quote.searchDetails?.checkOut,
          adults: quote.searchDetails?.adults,
          rooms: quote.searchDetails?.rooms,
        },
      });
    },
    [navigate]
  );

  const handleDelete = useCallback(
    async (id) => {
      if (confirmDeleteId !== id) {
        setConfirmDeleteId(id);
        return;
      }
      await remove(id);
      setConfirmDeleteId(null);
      if (previewQuote?.id === id) setPreviewQuote(null);
    },
    [confirmDeleteId, remove, previewQuote]
  );

  const handleShare = useCallback(
    async (quote) => {
      await markShared(quote);
    },
    [markShared]
  );

  return (
    <div className="sb-app-bg sb-hotel-bg">
      <div className="sb-hotel-bg-overlay" />
      <Header />

      <main className="sb-sq-page">
        <div className="sb-sq-page-head">
          <div>
            <h1>
              <i className="bi bi-journal-bookmark-fill" aria-hidden="true" />
              Saved Quotes
            </h1>
            <p>Manage, share, and reopen agent hotel quotes</p>
          </div>
          <div className="sb-sq-page-head-actions">
            <button
              type="button"
              className="sb-sq-btn"
              onClick={refresh}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise" aria-hidden="true" /> Refresh
            </button>
            <button
              type="button"
              className="sb-sq-btn sb-sq-btn--primary"
              onClick={() => navigate("/hotel-search-results")}
            >
              <i className="bi bi-plus-lg" aria-hidden="true" /> New quote
            </button>
          </div>
        </div>

        <div className="sb-sq-toolbar">
          <div className="sb-sq-search">
            <i className="bi bi-search" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by ID, title, guest, city, hotel…"
              aria-label="Search quotes"
            />
          </div>

          <div className="sb-sq-filters">
            <label htmlFor="sq-status">Status</label>
            <select
              id="sq-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All</option>
              {QUOTE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {statusLabel(s)}
                </option>
              ))}
            </select>

            <label htmlFor="sq-sort">Sort</label>
            <select
              id="sq-sort"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="updated">Last updated</option>
              <option value="title">Title A–Z</option>
              <option value="validity">Validity</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="sb-sq-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="sb-sq-loading">
            <i className="bi bi-arrow-repeat sb-spin" aria-hidden="true" />
            Loading quotes…
          </div>
        ) : filtered.length === 0 ? (
          <div className="sb-sq-empty">
            <i className="bi bi-journal-x" aria-hidden="true" />
            <h3>No quotes found</h3>
            <p>
              {query || statusFilter !== "all"
                ? "Try adjusting search or filters."
                : "Create a quote from hotel search results, then save it here."}
            </p>
            <button
              type="button"
              className="sb-sq-btn sb-sq-btn--primary"
              onClick={() => navigate("/hotel-search-results")}
            >
              Go to hotel search
            </button>
          </div>
        ) : (
          <div className="sb-sq-grid">
            {filtered.map((quote) => (
              <QuoteCard
                key={quote.id}
                quote={quote}
                onPreview={setPreviewQuote}
                onEdit={handleEdit}
                onDuplicate={duplicate}
                onDelete={handleDelete}
                onShare={handleShare}
                onMarkBooked={markBooked}
              />
            ))}
          </div>
        )}

        {confirmDeleteId && (
          <div className="sb-sq-toast" role="status">
            Click Delete again to confirm removal of {confirmDeleteId}
            <button type="button" onClick={() => setConfirmDeleteId(null)}>
              Cancel
            </button>
          </div>
        )}
      </main>

      <QuotePreviewModal
        quote={previewQuote}
        isOpen={!!previewQuote}
        onClose={() => setPreviewQuote(null)}
        onEdit={(q) => {
          setPreviewQuote(null);
          handleEdit(q);
        }}
        onShare={handleShare}
      />
    </div>
  );
}
