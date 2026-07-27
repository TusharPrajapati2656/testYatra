import CounterRow from "./CounterRow";
import CounterPanel from "./CounterPanel";

const DEFAULT_CLASS_NAMES = {
  cell: "common-field-cell",
  inner: "common-field-inner",
  label: "common-field-label",
  display: "hsb-rooms-guests-display",
  bigValue: "common-big-city",
  unitLabel: "hsb-room-label",
  subtitle: "common-sub-city",
};

const DEFAULT_PANEL_CLASS_NAMES = {
  dropdown: "fsb-dropdown hsb-rooms-dropdown",
  section: "hsb-rooms-section",
  applyBtn: "hsb-apply-btn",
};

const DEFAULT_COUNTER_CLASS_NAMES = {
  row: "hsb-counter-row",
  label: "hsb-counter-label",
  sub: "hsb-counter-sub",
  counter: "hsb-counter",
  counterBtn: "hsb-counter-btn",
  counterVal: "hsb-counter-val",
};

export default function RoomsGuestsField({
  fieldRef,
  label = "Rooms & Guests",
  rooms,
  adults,
  childrenCount,
  onRoomsChange,
  onAdultsChange,
  onChildrenChange,
  roomsSub = "Max 4 rooms",
  adultsSub,
  childrenSub,
  showDropdown,
  setShowDropdown,
  classNames,
  panelClassNames,
  counterClassNames,
}) {
  const cx = { ...DEFAULT_CLASS_NAMES, ...classNames };
  const panelCx = { ...DEFAULT_PANEL_CLASS_NAMES, ...panelClassNames };
  const counterCx = { ...DEFAULT_COUNTER_CLASS_NAMES, ...counterClassNames };
  const totalGuests = adults + childrenCount;

  return (
    <div ref={fieldRef} className={cx.cell}>
      <div className={cx.inner} onClick={() => setShowDropdown((v) => !v)}>
        <div className={cx.label}>{label}</div>

        <div className={cx.display}>
          <span className={cx.bigValue}>{rooms}</span>
          <span className={cx.unitLabel}>Room{rooms > 1 ? "s" : ""}</span>
        </div>

        <div className={cx.subtitle}>
          {totalGuests} Guest{totalGuests !== 1 ? "s" : ""}
        </div>
      </div>

      {showDropdown && (
        <CounterPanel classNames={panelCx} onApply={() => setShowDropdown(false)}>
          <CounterRow
            label="Rooms"
            sub={roomsSub}
            value={rooms}
            onIncrease={() => onRoomsChange(1)}
            onDecrease={() => onRoomsChange(-1)}
            classNames={counterCx}
          />
          <CounterRow
            label="Adults"
            sub={adultsSub}
            value={adults}
            onIncrease={() => onAdultsChange(1)}
            onDecrease={() => onAdultsChange(-1)}
            classNames={counterCx}
          />
          <CounterRow
            label="Children"
            sub={childrenSub}
            value={childrenCount}
            onIncrease={() => onChildrenChange(1)}
            onDecrease={() => onChildrenChange(-1)}
            classNames={counterCx}
          />
        </CounterPanel>
      )}
    </div>
  );
}
