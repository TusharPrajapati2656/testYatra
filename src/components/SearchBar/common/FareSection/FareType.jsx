export default function FareType({ fareTypes, fareType, setFareType }) {
  return (
    <div className="fsb-fare-row">
      <span className="common-section-label">Fare Type</span>

      {fareTypes.map((item) => (
        <button
          key={item}
          type="button"
          className={`common-fare-btn ${
            fareType === item ? "fsb-fare-active" : ""
          }`}
          onClick={() => setFareType(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
