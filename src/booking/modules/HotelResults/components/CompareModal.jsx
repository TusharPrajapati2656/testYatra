import React, { useMemo, useCallback } from "react";
import { money } from "../../../shared/bookingData";
import { useBodyScrollLock } from "../hooks/useBodyScrollLock";
import { useEscapeKey } from "../hooks/useEscapeKey";
import { buildCompareMatrix } from "../utils/compareAttributes";

function Stars({ count }) {
  const n = Number(count) || 0;
  return (
    <span className="sb-cmp-stars" aria-label={`${n} star`}>
      {Array.from({ length: n }).map((_, i) => (
        <i key={i} className="bi bi-star-fill" aria-hidden="true" />
      ))}
    </span>
  );
}

function BoolBadge({ value }) {
  const yes = value === "Yes";
  return (
    <span className={`sb-cmp-bool ${yes ? "is-yes" : "is-no"}`}>
      <i
        className={`bi ${yes ? "bi-check-circle-fill" : "bi-x-circle"}`}
        aria-hidden="true"
      />
      {value}
    </span>
  );
}

function CellContent({ type, value }) {
  if (value == null || value === "") {
    return <span className="sb-cmp-na">—</span>;
  }

  switch (type) {
    case "image":
      return (
        <img
          src={value}
          alt=""
          className="sb-cmp-hotel-img"
          loading="lazy"
        />
      );
    case "stars":
      return <Stars count={value} />;
    case "rating":
      return (
        <div className="sb-cmp-rating">
          <span className="sb-cmp-rating-score">{Number(value.rating).toFixed(1)}</span>
          <span className="sb-cmp-rating-meta">
            <b>{value.label}</b>
            <small>{value.reviews} reviews</small>
          </span>
        </div>
      );
    case "price":
      return <span className="sb-cmp-price">{money(value)}</span>;
    case "taxes":
      return (
        <div className="sb-cmp-taxes">
          <span>+{money(value.taxes)} taxes</span>
          <strong>{money(value.total)} total</strong>
        </div>
      );
    case "bool":
      return <BoolBadge value={value} />;
    case "badge":
      return (
        <span
          className={`sb-cmp-policy ${
            String(value).toLowerCase().includes("non") ? "is-non" : "is-yes"
          }`}
        >
          {value}
        </span>
      );
    case "margin":
      return value != null ? (
        <span className="sb-cmp-price">₹{Number(value).toLocaleString("en-IN")}</span>
      ) : (
        <span className="sb-cmp-na">—</span>
      );
    default:
      return <span className="sb-cmp-text">{String(value)}</span>;
  }
}

/**
 * Full-screen responsive comparison modal.
 * Columns = hotels; rows = attributes. Diffs highlighted, identical muted.
 */
export default function CompareModal({
  isOpen,
  hotels = [],
  onClose,
  onRemove,
  onViewDetails,
}) {
  useBodyScrollLock(isOpen);
  useEscapeKey(onClose, isOpen);

  const matrix = useMemo(() => buildCompareMatrix(hotels), [hotels]);

  const handleRemove = useCallback(
    (id) => {
      onRemove(id);
    },
    [onRemove]
  );

  if (!isOpen) return null;

  const colCount = hotels.length;

  return (
    <div
      className="sb-cmp-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sb-cmp-title"
      onClick={onClose}
    >
      <div
        className="sb-cmp-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="sb-cmp-header">
          <div className="sb-cmp-header-text">
            <h2 id="sb-cmp-title">
              <i className="bi bi-columns-gap" aria-hidden="true" />
              Compare hotels
            </h2>
            <p>
              {colCount} hotel{colCount !== 1 ? "s" : ""} selected
              {colCount < 2 ? " — add at least 2 to compare" : ""}
            </p>
          </div>
          <button
            type="button"
            className="sb-cmp-close"
            onClick={onClose}
            aria-label="Close comparison"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </header>

        {colCount === 0 ? (
          <div className="sb-cmp-empty">
            <p>No hotels selected for comparison.</p>
            <button type="button" className="sb-cmp-btn-secondary" onClick={onClose}>
              Back to results
            </button>
          </div>
        ) : (
          <div className="sb-cmp-scroll">
            <table
              className="sb-cmp-table"
              style={{
                "--sb-cmp-cols": colCount,
              }}
            >
              <thead>
                <tr>
                  <th className="sb-cmp-label-col" scope="col">
                    Feature
                  </th>
                  {hotels.map((hotel) => (
                    <th key={hotel.id} className="sb-cmp-hotel-col" scope="col">
                      <div className="sb-cmp-col-head">
                        <button
                          type="button"
                          className="sb-cmp-col-remove"
                          onClick={() => handleRemove(hotel.id)}
                          aria-label={`Remove ${hotel.name}`}
                          title="Remove from comparison"
                        >
                          <i className="bi bi-x" aria-hidden="true" />
                        </button>
                        <img
                          src={hotel.imageUrl}
                          alt=""
                          className="sb-cmp-col-thumb"
                          loading="lazy"
                        />
                        <span className="sb-cmp-col-name" title={hotel.name}>
                          {hotel.name}
                        </span>
                        <button
                          type="button"
                          className="sb-cmp-view-btn"
                          onClick={() => onViewDetails?.(hotel)}
                        >
                          View details
                          <i className="bi bi-chevron-right" aria-hidden="true" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrix.map((row) => {
                  if (row.key === "image" || row.key === "name") return null;

                  const rowClass = [
                    "sb-cmp-row",
                    row.differs ? "is-diff" : "",
                    row.identical ? "is-same" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <tr key={row.key} className={rowClass}>
                      <th className="sb-cmp-row-label" scope="row">
                        {row.label}
                        {row.differs && (
                          <span className="sb-cmp-diff-dot" title="Values differ" />
                        )}
                      </th>
                      {row.values.map((val, idx) => (
                        <td
                          key={hotels[idx]?.id || idx}
                          className={`sb-cmp-cell ${row.differs ? "is-diff" : "is-same"}`}
                        >
                          <CellContent type={row.type} value={val} />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <footer className="sb-cmp-footer">
          <span className="sb-cmp-footer-hint">
            {colCount >= 2
              ? "Highlighted rows show differences between hotels"
              : "Select 2 or more hotels to compare"}
          </span>
          <button type="button" className="sb-cmp-btn-secondary" onClick={onClose}>
            Close
          </button>
        </footer>
      </div>
    </div>
  );
}
