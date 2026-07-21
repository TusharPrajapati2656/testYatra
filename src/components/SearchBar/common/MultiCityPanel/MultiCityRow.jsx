export default function MultiCityRow({
  index,
  segment,
  cities,
  minDate,
  canRemove,
  onChange,
  onRemove,
}) {
  return (
    <div className="fsb-multi-row">
      <span className="fsb-sector-count">Flight {index + 1}</span>

      <select
        value={segment.from}
        onChange={(e) => onChange(index, "from", e.target.value)}
      >
        {cities.map((city) => (
          <option key={city.code} value={city.code}>
            {city.city} ({city.code})
          </option>
        ))}
      </select>

      <i className="bi bi-arrow-right" />

      <select
        value={segment.to}
        onChange={(e) => onChange(index, "to", e.target.value)}
      >
        {cities.map((city) => (
          <option key={city.code} value={city.code}>
            {city.city} ({city.code})
          </option>
        ))}
      </select>

      <input
        type="date"
        value={segment.date}
        min={minDate}
        onChange={(e) => onChange(index, "date", e.target.value)}
      />

      {canRemove && (
        <button
          type="button"
          className="fsb-remove-sector"
          onClick={() => onRemove(index)}
        >
          <i className="bi bi-x-lg" />
        </button>
      )}
    </div>
  );
}
