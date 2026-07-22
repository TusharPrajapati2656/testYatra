export default function TravellerCounter({
  label,
  sub,
  value,
  onIncrease,
  onDecrease,
}) {
  return (
    <div className="fsb-traveller-row">
      <div>
        <div className="fsb-tr-label">{label}</div>
        <div className="fsb-tr-sub">{sub}</div>
      </div>

      <div className="fsb-counter">
        <button className="fsb-counter-btn" onClick={onDecrease} type="button">
          -
        </button>

        <span className="fsb-counter-val">{value}</span>

        <button className="fsb-counter-btn" onClick={onIncrease} type="button">
          +
        </button>
      </div>
    </div>
  );
}
