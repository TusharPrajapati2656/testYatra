/**
 * Shared shell for a "dropdown full of CounterRows, plus an Apply button"
 * panel. Used by TravellerField (Flight: adults/children/infants + cabin
 * class) and RoomsGuestsField (Hotel/Package: rooms/adults/children).
 *
 * `extra` renders between the counter rows and the Apply button — this is
 * where Flight's CabinClass section slots in; Hotel/Package simply omit it.
 */
const DEFAULT_CLASS_NAMES = {
  dropdown: "fsb-dropdown fsb-traveller-dropdown",
  section: "fsb-traveller-section",
  applyBtn: "fsb-apply-btn",
};

export default function CounterPanel({ children, extra, onApply, classNames }) {
  const cx = { ...DEFAULT_CLASS_NAMES, ...classNames };

  return (
    <div className={cx.dropdown}>
      <div className={cx.section}>{children}</div>
      {extra}
      <button className={cx.applyBtn} type="button" onClick={onApply}>
        Apply
      </button>
    </div>
  );
}
