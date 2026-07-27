/**
 * A single "label / sub-label — [-] value [+]" row.
 * Renamed from TravellerCounter: it's used for Rooms/Adults/Children as much
 * as for Travellers, so "Traveller" in the name was misleading.
 *
 * classNames defaults match Flight's current fsb-* markup exactly, so
 * FlightSearchBar renders byte-identical output without passing any props.
 */
const DEFAULT_CLASS_NAMES = {
  row: "fsb-traveller-row",
  label: "fsb-tr-label",
  sub: "fsb-tr-sub",
  counter: "fsb-counter",
  counterBtn: "fsb-counter-btn",
  counterVal: "fsb-counter-val",
};

export default function CounterRow({
  label,
  sub,
  value,
  onIncrease,
  onDecrease,
  decreaseDisabled = false,
  increaseDisabled = false,
  classNames,
}) {
  const cx = { ...DEFAULT_CLASS_NAMES, ...classNames };

  return (
    <div className={cx.row}>
      <div>
        <div className={cx.label}>{label}</div>
        <div className={cx.sub}>{sub}</div>
      </div>

      <div className={cx.counter}>
        <button
          className={cx.counterBtn}
          onClick={onDecrease}
          type="button"
          disabled={decreaseDisabled}
          aria-label={`Decrease ${label}`}
        >
          -
        </button>

        <span className={cx.counterVal}>{value}</span>

        <button
          className={cx.counterBtn}
          onClick={onIncrease}
          type="button"
          disabled={increaseDisabled}
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}
