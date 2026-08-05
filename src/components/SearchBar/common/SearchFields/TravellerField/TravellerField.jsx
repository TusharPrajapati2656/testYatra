import CounterRow from "./CounterRow";
import CounterPanel from "./CounterPanel";
import CabinClass from "./CabinClass";
import guestIcon from "../../../../../assets/icons/guest.png";

export default function TravellerField({
  travellerRef,
  showDropdown,
  setShowDropdown,
  travellers,
  totalTravellers,
  cabinClass,
  setCabinClass,
  updateTraveller,
  icon = guestIcon,
}) {
  return (
    <div ref={travellerRef} className="common-field-cell">
      <div
        className="common-field-inner"
        onClick={() => setShowDropdown((prev) => !prev)}
      >
        <div className="common-field-label">
          {icon && (
            <span className="common-field-icon">
              {typeof icon === "string" ? (
                <img src={icon} alt="" className="common-field-icon-img" />
              ) : (
                icon
              )}
            </span>
          )}
          <span>Travellers</span>
        </div>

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
