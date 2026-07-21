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
          }`}
        >
          <span
            className={`fsb-radio-circle ${
              tripType === option.id ? "fsb-radio-circle-active" : ""
            }`}
          >
            {tripType === option.id && <span className="fsb-radio-dot" />}
          </span>

          {option.label}

          <input
            type="radio"
            name="tripType"
            value={option.id}
            checked={tripType === option.id}
            onChange={() => handleTripType(option.id)}
            className="fsb-radio-hidden"
          />
        </label>
      ))}
    </div>
  );
}
