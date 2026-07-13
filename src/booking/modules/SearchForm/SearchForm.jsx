import {
  cities,
  flights,
  dateLabel,
  offsetDate,
  defaultSearch,
} from "../../shared/bookingData";
import "./SearchForm.css";

export default function SearchForm({
  value = defaultSearch,
  onChange,
  compact = false,
  onSubmit,
}) {
  const update = (key, val) => onChange({ ...value, [key]: val });
  const fromCity = cities.find((city) => city.code === value.from);
  const toCity = cities.find((city) => city.code === value.to);
  const swap = () => onChange({ ...value, from: value.to, to: value.from });
  return (
    <form
      className={`sb-search-card ${compact ? "sb-search-compact" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      {!compact && (
        <div className="sb-trip-row">
          <div className="sb-radio-tabs">
            {[
              ["oneway", "One Way"],
              ["round", "Round Trip"],
              ["multi", "Multi City"],
            ].map(([id, label]) => (
              <label key={id} className={value.tripType === id ? "active" : ""}>
                <input
                  type="radio"
                  checked={value.tripType === id}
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
        <label className="sb-search-field">
          <small>FROM</small>
          <select
            value={value.from}
            onChange={(e) => update("from", e.target.value)}
          >
            {cities.map((c) => (
              <option key={c.code} value={c.code}>
                {c.city} ({c.code})
              </option>
            ))}
          </select>
          <span>{fromCity?.airport}</span>
        </label>
        <button
          className="sb-swap"
          type="button"
          onClick={swap}
          aria-label="Swap cities"
        >
          <i className="bi bi-arrow-left-right" />
        </button>
        <label className="sb-search-field">
          <small>TO</small>
          <select
            value={value.to}
            onChange={(e) => update("to", e.target.value)}
          >
            {cities.map((c) => (
              <option key={c.code} value={c.code}>
                {c.city} ({c.code})
              </option>
            ))}
          </select>
          <span>{toCity?.airport}</span>
        </label>
        <label className="sb-search-field sb-date">
          <small>DEPARTURE</small>
          <input
            type="date"
            min={offsetDate(0)}
            value={value.departure}
            onChange={(e) => update("departure", e.target.value)}
          />
          <span>{dateLabel(value.departure, { weekday: "long" })}</span>
        </label>
        {value.tripType === "round" && (
          <label className="sb-search-field sb-date">
            <small>RETURN</small>
            <input
              type="date"
              min={value.departure}
              value={value.returnDate}
              onChange={(e) => update("returnDate", e.target.value)}
            />
            <span>{dateLabel(value.returnDate, { weekday: "long" })}</span>
          </label>
        )}
        {value.tripType === "multi" && (
          <label className="sb-search-field sb-date">
            <small>SECTORS</small>
            <select
              value={value.segments?.length || 2}
              onChange={(e) => {
                const count = Number(e.target.value);
                const existing = value.segments?.length
                  ? value.segments
                  : [
                      {
                        from: value.from,
                        to: value.to,
                        date: value.departure,
                      },
                    ];
                const nextSegments = Array.from({ length: count }, (_, i) => {
                  const fallbackFrom =
                    i === 0 ? value.from : existing[i - 1]?.to || value.from;
                  const fallbackTo = i === 0 ? value.to : value.to;
                  return (
                    existing[i] || {
                      from: fallbackFrom,
                      to: fallbackTo,
                      date: offsetDate(14 + i * 2),
                    }
                  );
                });
                onChange({ ...value, segments: nextSegments });
              }}
            >
              {[2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} Cities
                </option>
              ))}
            </select>
            <span>{value.segments?.length || 2} flight sectors</span>
          </label>
        )}
        <label className="sb-search-field">
          <small>TRAVELLERS & CLASS</small>
          <div className="sb-inline-selects">
            <select
              value={value.adults}
              onChange={(e) => update("adults", Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} Adult{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
            <select
              value={value.cabin}
              onChange={(e) => update("cabin", e.target.value)}
            >
              <option>Economy</option>
              <option>Premium Economy</option>
              <option>Business</option>
            </select>
          </div>
          <span>
            {value.adults} traveller{value.adults > 1 ? "s" : ""}
          </span>
        </label>
      </div>
      <div className="result-search-btn">
        <button className="sb-primary sb-search-button" type="submit">
          <i className="bi bi-search" /> {compact ? "Search" : "Search flights"}
        </button>
      </div>
    </form>
  );
}
