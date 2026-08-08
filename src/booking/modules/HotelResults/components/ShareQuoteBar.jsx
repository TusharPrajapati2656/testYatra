import React from "react";
import { useNavigate } from "react-router-dom";

export default function ShareQuoteBar({
  selectedHotels = [],
  onOpenModal,
}) {
  const navigate = useNavigate();
  const count = selectedHotels?.length || 0;

  if (!count) {
    return (
      <button
        type="button"
        className="sb-quote-fab-btn sb-quote-fab-btn--muted"
        onClick={() => navigate("/hotel-saved-quotes")}
        title="Open Saved Quotes"
        aria-label="Open Saved Quotes"
      >
        <span className="sb-quote-fab-icon" aria-hidden="true">
          <i className="bi bi-journal-bookmark-fill" />
        </span>
        <span className="sb-quote-fab-text">Saved Quotes</span>
      </button>
    );
  }

  return (
    <div className="sb-quote-fab-group">
      <button
        type="button"
        className="sb-quote-fab-btn sb-quote-fab-btn--secondary"
        onClick={() => navigate("/hotel-saved-quotes")}
        title="Open Saved Quotes"
        aria-label="Open Saved Quotes"
      >
        <span className="sb-quote-fab-icon" aria-hidden="true">
          <i className="bi bi-journal-bookmark-fill" />
        </span>
      </button>
      <button
        type="button"
        className="sb-quote-fab-btn"
        onClick={onOpenModal}
        title="Open Agent Quote Manager"
        aria-label={`Open Agent Quote Manager, ${count} of 5 hotels selected`}
      >
        <span className="sb-quote-fab-icon" aria-hidden="true">
          <i className="bi bi-file-earmark-text-fill" />
        </span>
        <span className="sb-quote-fab-text">Agent Quote</span>
        <span className="sb-quote-fab-count">{count}/5</span>
      </button>
    </div>
  );
}
