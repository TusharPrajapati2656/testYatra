import CounterRow from "./CounterRow";
import CounterPanel from "./CounterPanel";
import CabinClass from "./CabinClass";

/**
 * Flight's traveller field: Adults / Children / Infants + Cabin Class.
 * External prop contract is unchanged from before this refactor — only the
 * dropdown internals now delegate to the shared CounterRow/CounterPanel
 * primitives instead of duplicating that markup locally.
 */
export default function TravellerField({
  travellerRef,
  showDropdown,
  setShowDropdown,
  travellers,
  totalTravellers,
  cabinClass,
  setCabinClass,
  updateTraveller,
}) {
  return (
    <div ref={travellerRef} className="common-field-cell">
      <div
        className="common-field-inner"
        onClick={() => setShowDropdown((prev) => !prev)}
      >
        <div className="common-field-label">Travellers</div>

        <div className="fsb-traveller-count">
          <span className="common-big-city">{totalTravellers}</span>

          <span className="fsb-person-label">
            {totalTravellers === 1 ? "Person" : "Persons"}
          </span>
        </div>

        <div className="common-sub-city">{cabinClass}</div>
      </div>

      {showDropdown && (
        <CounterPanel
          extra={<CabinClass cabinClass={cabinClass} setCabinClass={setCabinClass} />}
          onApply={() => setShowDropdown(false)}
        >
          <CounterRow
            label="Adults"
            sub="12+ yrs"
            value={travellers.adults}
            onIncrease={() => updateTraveller("adults", 1)}
            onDecrease={() => updateTraveller("adults", -1)}
          />

          <CounterRow
            label="Children"
            sub="2-12 yrs"
            value={travellers.children}
            onIncrease={() => updateTraveller("children", 1)}
            onDecrease={() => updateTraveller("children", -1)}
          />

          <CounterRow
            label="Infants"
            sub="Below 2 yrs"
            value={travellers.infants}
            onIncrease={() => updateTraveller("infants", 1)}
            onDecrease={() => updateTraveller("infants", -1)}
          />
        </CounterPanel>
      )}
    </div>
  );
}
