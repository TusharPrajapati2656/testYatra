import React from "react";
import {
  formatQuoteDate,
  formatQuoteDateTime,
  statusLabel,
} from "../utils/quoteHelpers";

function moneyIn(n) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

/**
 * Single saved-quote card for the Saved Quotes list.
 */
export default function QuoteCard({
  quote,
  onPreview,
  onEdit,
  onDuplicate,
  onDelete,
  onShare,
  onMarkBooked,
}) {
  const hotelCount = quote.hotels?.length || 0;
  const thumbs = (quote.hotels || []).slice(0, 3);

  return (
    <article className="sb-sq-card">
      <div className="sb-sq-card-top">
        <div className="sb-sq-card-id-row">
          <span className="sb-sq-id">{quote.id}</span>
          <span className={`sb-sq-status sb-sq-status--${quote.status}`}>
            {statusLabel(quote.status)}
          </span>
        </div>
        <h3 className="sb-sq-title" title={quote.title}>
          {quote.title}
        </h3>
        <p className="sb-sq-meta">
          <span>
            <i className="bi bi-person" aria-hidden="true" />
            {quote.customerName}
          </span>
          <span>
            <i className="bi bi-geo-alt" aria-hidden="true" />
            {quote.searchDetails?.city || "—"}
          </span>
          <span>
            <i className="bi bi-calendar3" aria-hidden="true" />
            {quote.searchDetails?.checkIn || "—"}
            {quote.searchDetails?.checkOut
              ? ` → ${quote.searchDetails.checkOut}`
              : ""}
          </span>
        </p>
      </div>

      <div className="sb-sq-thumbs">
        {thumbs.map((h) => (
          <img
            key={h.id}
            src={h.imageUrl}
            alt=""
            className="sb-sq-thumb"
            loading="lazy"
          />
        ))}
        {hotelCount > 3 && (
          <span className="sb-sq-thumb-more">+{hotelCount - 3}</span>
        )}
        <span className="sb-sq-hotel-count">
          {hotelCount} hotel{hotelCount !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="sb-sq-totals">
        <div>
          <small>Selling</small>
          <strong>{moneyIn(quote.totals?.selling)}</strong>
        </div>
        <div>
          <small>Taxes</small>
          <strong>{moneyIn(quote.totals?.taxes)}</strong>
        </div>
        <div>
          <small>Grand total</small>
          <strong className="sb-sq-grand">{moneyIn(quote.totals?.grand)}</strong>
        </div>
      </div>

      <div className="sb-sq-dates">
        <span>Created {formatQuoteDate(quote.createdAt)}</span>
        <span>Updated {formatQuoteDateTime(quote.updatedAt)}</span>
        <span>
          Valid till {formatQuoteDate(quote.validUntil)}
        </span>
      </div>

      {quote.notes ? (
        <p className="sb-sq-notes" title={quote.notes}>
          <i className="bi bi-sticky" aria-hidden="true" /> {quote.notes}
        </p>
      ) : null}

      <div className="sb-sq-actions">
        <button type="button" className="sb-sq-btn" onClick={() => onPreview(quote)}>
          <i className="bi bi-eye" aria-hidden="true" /> Preview
        </button>
        <button type="button" className="sb-sq-btn" onClick={() => onEdit(quote)}>
          <i className="bi bi-pencil" aria-hidden="true" /> Edit
        </button>
        <button type="button" className="sb-sq-btn" onClick={() => onShare(quote)}>
          <i className="bi bi-whatsapp" aria-hidden="true" /> Share
        </button>
        <button
          type="button"
          className="sb-sq-btn"
          onClick={() => onDuplicate(quote.id)}
        >
          <i className="bi bi-copy" aria-hidden="true" /> Duplicate
        </button>
        {quote.status !== "booked" && (
          <button
            type="button"
            className="sb-sq-btn sb-sq-btn--success"
            onClick={() => onMarkBooked(quote.id)}
          >
            <i className="bi bi-check2-circle" aria-hidden="true" /> Booked
          </button>
        )}
        <button
          type="button"
          className="sb-sq-btn sb-sq-btn--danger"
          onClick={() => onDelete(quote.id)}
        >
          <i className="bi bi-trash" aria-hidden="true" /> Delete
        </button>
      </div>
    </article>
  );
}
