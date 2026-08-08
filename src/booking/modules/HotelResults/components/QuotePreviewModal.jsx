import React from "react";
import { useBodyScrollLock } from "../hooks/useBodyScrollLock";
import { useEscapeKey } from "../hooks/useEscapeKey";
import {
  formatQuoteDate,
  formatQuoteDateTime,
  statusLabel,
  buildWhatsAppMessage,
} from "../utils/quoteHelpers";

function moneyIn(n) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

export default function QuotePreviewModal({
  quote,
  isOpen,
  onClose,
  onEdit,
  onShare,
}) {
  useBodyScrollLock(isOpen);
  useEscapeKey(onClose, isOpen);

  if (!isOpen || !quote) return null;

  const previewText = buildWhatsAppMessage(quote);

  return (
    <div className="sb-sq-preview-overlay" onClick={onClose} role="presentation">
      <div
        className="sb-sq-preview-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sb-sq-preview-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="sb-sq-preview-header">
          <div>
            <h2 id="sb-sq-preview-title">{quote.title}</h2>
            <p>
              <span className="sb-sq-id">{quote.id}</span>
              <span className={`sb-sq-status sb-sq-status--${quote.status}`}>
                {statusLabel(quote.status)}
              </span>
            </p>
          </div>
          <button
            type="button"
            className="sb-sq-preview-close"
            onClick={onClose}
            aria-label="Close preview"
          >
            &times;
          </button>
        </header>

        <div className="sb-sq-preview-body">
          <div className="sb-sq-preview-brand">
            <div className="sb-sq-brand-left">
              <strong className="sb-sq-brand-name">YatraB2B Private Limited</strong>
              <span className="sb-sq-brand-sub">Sultanpur, New Delhi · +91 99580 000514 · GSTIN 07AABCY1234D1Z5</span>
            </div>
            <div className="sb-sq-brand-right">
              <span className="sb-sq-brand-badge">Official Quote</span>
            </div>
          </div>

          <div className="sb-sq-preview-grid">
            <div>
              <label>Guest</label>
              <p>{quote.customerName}</p>
            </div>
            <div>
              <label>Agent</label>
              <p>{quote.agentName}</p>
            </div>
            <div>
              <label>City / Dates</label>
              <p>
                {quote.searchDetails?.city || "—"} ·{" "}
                {quote.searchDetails?.checkIn || "—"}
                {quote.searchDetails?.checkOut
                  ? ` → ${quote.searchDetails.checkOut}`
                  : ""}
              </p>
            </div>
            <div>
              <label>Guests / Rooms</label>
              <p>
                {quote.searchDetails?.adults || 2} guests ·{" "}
                {quote.searchDetails?.rooms || 1} room(s)
              </p>
            </div>
            <div>
              <label>Valid until</label>
              <p>{formatQuoteDate(quote.validUntil)}</p>
            </div>
            <div>
              <label>Last updated</label>
              <p>{formatQuoteDateTime(quote.updatedAt)}</p>
            </div>
          </div>

          {quote.notes && (
            <div className="sb-sq-preview-notes">
              <label>Notes</label>
              <p>{quote.notes}</p>
            </div>
          )}

          <h3 className="sb-sq-preview-section">Hotels ({quote.hotels?.length || 0})</h3>
          <div className="sb-sq-preview-hotels">
            {(quote.hotels || []).map((h) => (
              <div key={h.id} className="sb-sq-preview-hotel">
                <img src={h.imageUrl} alt="" loading="lazy" />
                <div className="sb-sq-preview-hotel-info">
                  <strong>{h.name}</strong>
                  <span>{h.location}</span>
                  <span>{h.roomType}</span>
                  <div className="sb-sq-preview-prices">
                    <s>{moneyIn(h.originalPrice)}</s>
                    <b>{moneyIn(h.finalPrice)}/nt</b>
                    <span>
                      +{moneyIn(h.taxes)} tax · {moneyIn(h.total)} total
                    </span>
                    <span className="sb-sq-margin-tag">{h.marginLabel}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="sb-sq-preview-grand">
            <span>Grand total (all options)</span>
            <strong>{moneyIn(quote.totals?.grand)}</strong>
          </div>

          <div className="sb-sq-preview-wa">
            <label>WhatsApp message</label>
            <pre>{previewText}</pre>
          </div>
        </div>

        <footer className="sb-sq-preview-footer">
          <button type="button" className="sb-sq-btn" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="sb-sq-btn"
            onClick={() => onEdit(quote)}
          >
            <i className="bi bi-pencil" aria-hidden="true" /> Edit quote
          </button>
          <button
            type="button"
            className="sb-sq-btn sb-sq-btn--whatsapp"
            onClick={() => onShare(quote)}
          >
            <i className="bi bi-whatsapp" aria-hidden="true" /> Share via WhatsApp
          </button>
        </footer>
      </div>
    </div>
  );
}
