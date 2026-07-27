import SectionLabel from "../SectionLabel";

export default function FareType({ fareTypes, fareType, setFareType }) {
  return (
    <div className="common-fare-row">
      <SectionLabel>Fare Type</SectionLabel>

      {fareTypes.map((item) => (
        <button
          key={item}
          type="button"
          className={`common-popular-btn ${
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
