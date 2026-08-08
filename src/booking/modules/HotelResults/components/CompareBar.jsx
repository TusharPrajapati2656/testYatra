import React from "react";

/**
 * Floating bar showing hotels selected for comparison.
 * Compare CTA enabled only when ≥ 2 hotels are selected.
 */
export default function CompareBar({
  hotels = [],
  max = 5,
  canCompare = false,
  limitReached = false,
  onRemove,
  onClear,
  onCompare,
}) {
  if (!hotels.length) return null;

  return (
    <div
      className="sb-compare-bar"
      role="region"
      aria-label="Hotel comparison selection"
    >
      <div className="sb-compare-bar-inner">
        <div className="sb-compare-bar-list">
          {hotels.map((hotel) => (
            <div key={hotel.id} className="sb-compare-bar-chip">
              <img
                src={hotel.imageUrl}
                alt=""
                className="sb-compare-bar-thumb"
                loading="lazy"
              />
              <span className="sb-compare-bar-name" title={hotel.name}>
                {hotel.name}
              </span>
              <button
                type="button"
                className="sb-compare-bar-remove"
                onClick={() => onRemove(hotel.id)}
                aria-label={`Remove ${hotel.name} from comparison`}
                title="Remove"
              >
                <i className="bi bi-x" aria-hidden="true" />
              </button>
            </div>
          ))}

          {Array.from({ length: Math.max(0, max - hotels.length) }).map(
            (_, i) => (
              <div
                key={`slot-${i}`}
                className="sb-compare-bar-slot"
                aria-hidden="true"
              >
                <i className="bi bi-plus-lg" />
              </div>
            )
          )}
        </div>

        <div className="sb-compare-bar-actions">
          {limitReached && (
            <span className="sb-compare-bar-limit" role="status">
              Max {max} hotels
            </span>
          )}
          <span className="sb-compare-bar-count">
            {hotels.length}/{max}
          </span>
          <button
            type="button"
            className="sb-compare-bar-clear"
            onClick={onClear}
          >
            Clear
          </button>
          <button
            type="button"
            className="sb-compare-bar-cta"
            onClick={onCompare}
            disabled={!canCompare}
            title={
              canCompare
                ? "Open comparison"
                : "Select at least 2 hotels to compare"
            }
          >
            <i className="bi bi-columns-gap" aria-hidden="true" />
            Compare
          </button>
        </div>
      </div>
    </div>
  );
}
