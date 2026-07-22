import TravellerCounter from "./HotelTravellerCounterTravellerCounter";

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
        <div className="fsb-dropdown fsb-traveller-dropdown">
          <div className="fsb-traveller-section">
            <TravellerCounter
              label="Room"
              sub="Max 4 Rooms"
              value={travellers.room}
              onIncrease={() => updateTraveller("room", 1)}
              onDecrease={() => updateTraveller("room", -1)}
            />

            <TravellerCounter
              label="Adults"
              sub="18 + Years"
              value={travellers.children}
              onIncrease={() => updateTraveller("adults", 1)}
              onDecrease={() => updateTraveller("adults", -1)}
            />

            <TravellerCounter
              label="Children"
              sub="2 - 17 Year"
              value={travellers.infants}
              onIncrease={() => updateTraveller("children", 1)}
              onDecrease={() => updateTraveller("children", -1)}
            />
          </div>
          <button
            className="fsb-apply-btn"
            type="button"
            onClick={() => setShowDropdown(false)}
          >
            Apply
          </button>
        </div>
      )}
    </div>
  );
}
