import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TravellerCounter from "../SearchBar/common/SearchFields/TravellerField/TravellerCounter";
import FareType from "../SearchBar/common/FareSection/FareType";
import { FARE_TYPES } from "../../constants/flight/fareTypes";
import {
  getTravellerLimits,
  getTravellerMessage,
  formatTravellerSummary,
  applyTravellerDelta,
} from "../../utils/flight/travellerRules";
import { searchToParams } from "../../booking/shared/bookingData";
import { getToday, addDays } from "../../utils/flight/dateUtils";
// Reuses the search bar's traveller-counter/fare-type styling (.fsb-*) —
// imported directly so this modal renders correctly even if it's ever
// opened from a page that doesn't already mount <FlightSearchBar>.
import "../SearchBar/FlightSearchBar.css";
import "./ExploreFlightModal.css";

/**
 * ExploreFlightModal.jsx
 * -----------------------------------------------------------------------
 * "Explore flights" on a Popular Destinations card doesn't have a flight to
 * open a fare/seat picker for yet — only a route (origin/destination) from
 * the backend-driven destination catalogue. This collects just enough
 * (dates, travellers, fare type) to run a real GET /flights/search, then
 * hands off to the Results page the same way the main search bar does.
 */
export default function ExploreFlightModal({ destination, onClose }) {
  const navigate = useNavigate();
  const [tripType, setTripType] = useState("oneway");
  const [departure, setDeparture] = useState(getToday());
  const [returnDate, setReturnDate] = useState(addDays(getToday(), 2));
  const [travellers, setTravellers] = useState({ adults: 1, children: 0, infants: 0 });
  const [travellerTouched, setTravellerTouched] = useState(false);
  const [fareType, setFareType] = useState("Regular");

  const limits = getTravellerLimits(travellers);
  const message = travellerTouched ? getTravellerMessage(travellers) : "";

  const updateTraveller = (type, delta) => {
    setTravellerTouched(true);
    setTravellers((prev) => applyTravellerDelta(prev, type, delta));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!departure) return;

    const params = searchToParams({
      from: destination.originCode,
      to: destination.destinationCode,
      departure,
      tripType: tripType === "round" ? "round" : "oneway",
      returnDate: tripType === "round" ? returnDate : "",
      adults: travellers.adults,
      children: travellers.children,
      infants: travellers.infants,
      cabin: "Economy",
      fareType,
    });

    navigate(`/flights?${params.toString()}`);
  };

  return (
    <div className="efm-backdrop" onMouseDown={onClose}>
      <div className="efm-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="efm-head">
          <div>
            <span>Explore flights</span>
            <h2>
              {destination.originCode} <i className="bi bi-arrow-right" /> {destination.city}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <form className="efm-body" onSubmit={handleSubmit}>
          <div className="efm-trip-toggle" role="radiogroup" aria-label="Trip type">
            <button
              type="button"
              className={tripType === "oneway" ? "active" : ""}
              onClick={() => setTripType("oneway")}
            >
              One-way
            </button>
            <button
              type="button"
              className={tripType === "round" ? "active" : ""}
              onClick={() => setTripType("round")}
            >
              Round trip
            </button>
          </div>

          <div className="efm-date-row">
            <label className="efm-date-field">
              <span>Departure</span>
              <input
                type="date"
                value={departure}
                min={getToday()}
                onChange={(e) => {
                  setDeparture(e.target.value);
                  if (returnDate && returnDate < e.target.value) {
                    setReturnDate(addDays(e.target.value, 1));
                  }
                }}
                required
              />
            </label>

            <label className="efm-date-field">
              <span>Return {tripType === "oneway" && "(optional)"}</span>
              <input
                type="date"
                value={returnDate}
                min={departure ? addDays(departure, 1) : getToday()}
                disabled={tripType === "oneway"}
                onChange={(e) => setReturnDate(e.target.value)}
              />
            </label>
          </div>

          <div className="efm-travellers">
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

            {message && (
              <div className="fsb-traveller-message">
                <i className="bi bi-info-circle-fill" />
                <span>{message}</span>
              </div>
            )}
          </div>

          <FareType fareTypes={FARE_TYPES} fareType={fareType} setFareType={setFareType} />

          <button type="submit" className="efm-submit">
            Search flights <i className="bi bi-arrow-right" />
          </button>
        </form>
      </div>
    </div>
  );
}
