// Flip to true to bring Multi City back — the search flow (sectors panel),
// the results page's per-leg search, and the switch bar are all already
// built and untouched; this is the only gate keeping it unreachable.
export const MULTI_CITY_ENABLED = false;

const OPTIONS = [
  {
    id: "one-way",
    label: "One Way",
  },
  {
    id: "round-trip",
    label: "Round Trip",
  },
  {
    id: "multi-city",
    label: "Multi City",
    disabled: !MULTI_CITY_ENABLED,
  },
];

export default function TripTypeSelector({ tripType, handleTripType }) {
  return (
    <div className="fsb-trip-row">
      {OPTIONS.map((option) => (
        <label
          key={option.id}
          className={`common-radio-label ${
            tripType === option.id ? "common-radio-active" : ""
          } ${option.disabled ? "common-radio-disabled" : ""}`}
        >
          <span
            className={`fsb-radio-circle ${
              tripType === option.id ? "fsb-radio-circle-active" : ""
            }`}
          >
            {tripType === option.id && <span className="fsb-radio-dot" />}
          </span>

          {option.label}

          {option.disabled && <em className="fsb-trip-upcoming">Coming Soon</em>}

          <input
            type="radio"
            name="tripType"
            value={option.id}
            checked={tripType === option.id}
            disabled={option.disabled}
            onChange={() => !option.disabled && handleTripType(option.id)}
            className="fsb-radio-hidden"
          />
        </label>
      ))}
    </div>
  );
}
