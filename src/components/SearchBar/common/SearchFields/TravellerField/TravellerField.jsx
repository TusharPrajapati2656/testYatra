import TravellerCounter from "./TravellerCounter";
import CabinClass from "./CabinClass";
import useFieldFloating from "../../useFieldFloating";
import { formatTravellerSummary } from "../../../../../utils/flight/travellerRules";

export default function TravellerField({
  travellerRef,
  showDropdown,
  setShowDropdown,
  travellers,
  totalTravellers,
  travellerLimits,
  travellerMessage,
  cabinClass,
  setCabinClass,
  updateTraveller,
}) {
  const { referenceRef, floatingRef, floatingStyles } = useFieldFloating(travellerRef);
  const limits = travellerLimits || {};

  return (
    <div ref={referenceRef} className="common-field-cell">
      <div
        className="common-field-inner"
        onClick={() => setShowDropdown((prev) => !prev)}
      >
        <div className="fsb-field-label">Travellers</div>

        <div className="fsb-traveller-count">
          <span className="fsb-big-city">{totalTravellers}</span>

          <span className="fsb-person-label">
            {totalTravellers === 1 ? "Person" : "Persons"}
          </span>
        </div>

        <div className="fsb-sub-city">{cabinClass}</div>
      </div>

      {showDropdown && (
        <div
          ref={floatingRef}
          style={floatingStyles}
          className="fsb-dropdown fsb-traveller-dropdown"
        >
          <div className="fsb-traveller-section">
            <div className="fsb-traveller-summary">{formatTravellerSummary(travellers)}</div>

            <TravellerCounter
              label="Adults"
              sub="12+ yrs"
              value={travellers.adults}
              onIncrease={() => updateTraveller("adults", 1)}
              onDecrease={() => updateTraveller("adults", -1)}
              canIncrease={limits.canIncreaseAdults}
              canDecrease={limits.canDecreaseAdults}
            />

            <TravellerCounter
              label="Children"
              sub="2-12 yrs"
              value={travellers.children}
              onIncrease={() => updateTraveller("children", 1)}
              onDecrease={() => updateTraveller("children", -1)}
              canIncrease={limits.canIncreaseChildren}
              canDecrease={limits.canDecreaseChildren}
            />

            <TravellerCounter
              label="Infants"
              sub="Below 2 yrs"
              value={travellers.infants}
              onIncrease={() => updateTraveller("infants", 1)}
              onDecrease={() => updateTraveller("infants", -1)}
              canIncrease={limits.canIncreaseInfants}
              canDecrease={limits.canDecreaseInfants}
            />

            {travellerMessage && (
              <div className="fsb-traveller-message">
                <i className="bi bi-info-circle-fill" />
                <span>{travellerMessage}</span>
              </div>
            )}
          </div>

          <CabinClass cabinClass={cabinClass} setCabinClass={setCabinClass} />
        </div>
      )}
    </div>
  );
}
