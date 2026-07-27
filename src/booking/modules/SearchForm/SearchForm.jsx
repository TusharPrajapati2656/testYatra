import { useState, useEffect } from "react";
import {
  cities,
  offsetDate,
  defaultSearch,
} from "../../shared/bookingData";
import "./searchForm.css";

export default function SearchForm({
  value = defaultSearch,
  onChange,
  compact = false,
  onSubmit,
}) {
  const [localSearch, setLocalSearch] = useState(value);

  useEffect(() => {
    setLocalSearch(value);
  }, [value]);

  const update = (key, val) => {
    setLocalSearch((prev) => ({ ...prev, [key]: val }));
  };

  const swap = () => {
    setLocalSearch((prev) => ({
      ...prev,
      from: prev.to,
      to: prev.from,
    }));
  };

  const isReturnDisabled = localSearch.tripType === "oneway";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onChange) onChange(localSearch);
    if (onSubmit) onSubmit(localSearch);
  };

  return (
    <form
      className={`sb-search-card ${compact ? "sb-search-compact" : ""}`}
      onSubmit={handleSubmit}
    >
      {!compact && (
        <div className="sb-trip-row">
          <div className="sb-radio-tabs">
            {[
              ["oneway", "One Way"],
              ["round", "Round Trip"],
              ["multi", "Multi City"],
            ].map(([id, label]) => (
              <label key={id} className={localSearch.tripType === id ? "active" : ""}>
                <input
                  type="radio"
                  name="tripType"
                  checked={localSearch.tripType === id}
                  onChange={() => update("tripType", id)}
                />
                {label}
              </label>
            ))}
          </div>
          <span>Book domestic and international flights</span>
        </div>
      )}

      <div className="sb-search-grid">
        {/* Field 1: Trip Type */}
        <label className="sb-search-field">
          <small>TRIP TYPE</small>
          <select
            value={localSearch.tripType || "oneway"}
            onChange={(e) => update("tripType", e.target.value)}
          >
            <option value="oneway">One Way</option>
            <option value="round">Round Trip</option>
            <option value="multi">Multi City</option>
          </select>
        </label>

        {/* Field 2: From */}
        <label className="sb-search-field">
          <small>FROM</small>
          <select
            value={localSearch.from}
            onChange={(e) => update("from", e.target.value)}
          >
            {cities.map((c) => (
              <option key={c.code} value={c.code}>
                {c.city}
              </option>
            ))}
          </select>
        </label>

        {/* Swap Button */}
        <button
          className="sb-swap"
          type="button"
          onClick={swap}
          aria-label="Swap cities"
        >
          <i className="bi bi-arrow-left-right" />
        </button>

        {/* Field 3: To */}
        <label className="sb-search-field">
          <small>TO</small>
          <select
            value={localSearch.to}
            onChange={(e) => update("to", e.target.value)}
          >
            {cities.map((c) => (
              <option key={c.code} value={c.code}>
                {c.city}
              </option>
            ))}
          </select>
        </label>

        {/* Field 4: Departure */}
        <label className="sb-search-field sb-date">
          <small>DEPARTURE</small>
          <input
            type="date"
            min={offsetDate(0)}
            value={localSearch.departure}
            onChange={(e) => update("departure", e.target.value)}
          />
        </label>

        {/* Field 5: Return */}
        <label
          className={`sb-search-field sb-date ${
            isReturnDisabled ? "sb-disabled" : ""
          }`}
        >
          <small>RETURN</small>
          <input
            type="date"
            min={localSearch.departure}
            disabled={isReturnDisabled}
            value={localSearch.returnDate || ""}
            onChange={(e) => update("returnDate", e.target.value)}
          />
        </label>

        {/* Field 6 (Optional): Multi-City Sectors */}
        {localSearch.tripType === "multi" && (
          <label className="sb-search-field">
            <small>SECTORS</small>
            <select
              value={localSearch.segments?.length || 2}
              onChange={(e) => {
                const count = Number(e.target.value);
                const existing = localSearch.segments?.length
                  ? localSearch.segments
                  : [
                      {
                        from: localSearch.from,
                        to: localSearch.to,
                        date: localSearch.departure,
                      },
                    ];
                const nextSegments = Array.from({ length: count }, (_, i) => {
                  const fallbackFrom =
                    i === 0
                      ? localSearch.from
                      : existing[i - 1]?.to || localSearch.from;
                  const fallbackTo = localSearch.to;
                  return (
                    existing[i] || {
                      from: fallbackFrom,
                      to: fallbackTo,
                      date: offsetDate(14 + i * 2),
                    }
                  );
                });
                setLocalSearch((prev) => ({ ...prev, segments: nextSegments }));
              }}
            >
              {[2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} Cities
                </option>
              ))}
            </select>
          </label>
        )}

        {/* Field 7: Travellers */}
        <label className="sb-search-field">
          <small>TRAVELLERS</small>
          <select
            value={localSearch.adults}
            onChange={(e) => update("adults", Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} Adult{n > 1 ? "s" : ""}
              </option>
            ))}
          </select>
        </label>

        {/* Field 8: Cabin Class */}
        <label className="sb-search-field">
          <small>CABIN CLASS</small>
          <select
            value={localSearch.cabin}
            onChange={(e) => update("cabin", e.target.value)}
          >
            <option value="Economy">Economy</option>
            <option value="Premium Economy">Premium Economy</option>
            <option value="Business">Business</option>
            <option value="First">First Class</option>
          </select>
        </label>
      </div>

      {/* CTA Search Button */}
      <div className="result-search-btn">
        <button className="sb-primary sb-search-button" type="submit">
          <i className="bi bi-search" /> {compact ? "Search" : "Search flights"}
        </button>
      </div>
    </form>
  );
}