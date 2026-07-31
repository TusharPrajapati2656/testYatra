import CityField from "./CityField";
import SwapButton from "./SwapButton";
import DateField from "./DateField";
import TravellerField from "./TravellerField";
import { addDays } from "../../../../utils/flight/dateUtils";

import "./SearchFields.css";

export default function SearchFields({
  /* From */
  from,
  fromQuery,
  setFromQuery,
  filteredFrom,
  showFromDropdown,
  setShowFromDropdown,
  setFrom,
  fromRef,

  /* To */
  to,
  toQuery,
  setToQuery,
  filteredTo,
  showToDropdown,
  setShowToDropdown,
  setTo,
  toRef,

  /* Swap */
  swapCities,

  /* Departure */
  departure,
  showDepartureCalendar,
  setShowDepartureCalendar,
  handleDepartureSelect,
  startDateRef,

  /* Return */
  returnDate,
  showReturnCalendar,
  setShowReturnCalendar,
  handleReturnSelect,
  endDateRef,

  /* Trip */
  tripType,
  handleTripType,

  /* Traveller */
  travellerRef,
  travellers,
  totalTravellers,
  travellerLimits,
  travellerMessage,
  cabinClass,
  setCabinClass,
  showTravellerDropdown,
  setShowTravellerDropdown,
  updateTraveller,

  /* Utils */
  formatDate,
}) {
  // Multi-city collects its own from/to/date per sector below (see
  // MultiCityPanel) — a single From/To/Departure/Return up here would just
  // duplicate (From/Departure) or flat-out not apply (To/Return, since a
  // multi-city trip has no single destination or return leg).
  const isMultiCity = tripType === "multi-city";

  return (
    <div className="common-fields-outer">

      {!isMultiCity && (
        <>
          <CityField
            label="From"
            city={from}
            query={fromQuery}
            setQuery={setFromQuery}
            placeholder="Search city or airport..."
            items={filteredFrom}
            showDropdown={showFromDropdown}
            setShowDropdown={setShowFromDropdown}
            fieldRef={fromRef}
            onClick={() => {
              setShowFromDropdown(true);
              setFromQuery("");
            }}
            onSelect={(city) => {
              setFrom(city);
              setShowFromDropdown(false);
            }}
            getKey={(city) => city.code}
          />

          <SwapButton onClick={swapCities} />

          <CityField
            label="To"
            city={to}
            query={toQuery}
            setQuery={setToQuery}
            placeholder="Search city or airport..."
            items={filteredTo}
            showDropdown={showToDropdown}
            setShowDropdown={setShowToDropdown}
            fieldRef={toRef}
            onClick={() => {
              setShowToDropdown(true);
              setToQuery("");
            }}
            onSelect={(city) => {
              setTo(city);
              setShowToDropdown(false);
            }}
            getKey={(city) => city.code}
          />

          <DateField
            label="Departure"
            value={departure}
            subtitle="Flexible fares enabled"
            placeholder="Select Date"
            showCalendar={showDepartureCalendar}
            setShowCalendar={setShowDepartureCalendar}
            onDateSelect={handleDepartureSelect}
            minDate={new Date().toISOString().split("T")[0]}
            fieldRef={startDateRef}
            formatter={formatDate}
          />

          <DateField
            label="Return"
            value={tripType === "round-trip" ? returnDate : null}
            subtitle={
              tripType === "round-trip"
                ? "Best return matrix"
                : "Click to add return"
            }
            placeholder="+ Add Date"
            showCalendar={showReturnCalendar}
            setShowCalendar={setShowReturnCalendar}
            onDateSelect={handleReturnSelect}
            minDate={departure ? addDays(departure, 1) : departure}
            rangeStart={tripType === "round-trip" ? departure : null}
            fieldRef={endDateRef}
            formatter={formatDate}
            disabled={tripType === "one-way"}
            onDisabledClick={() => handleTripType("round-trip")}
            className={
              tripType === "one-way"
                ? "fsb-return-disabled"
                : ""
            }
          />
        </>
      )}

      <TravellerField
        travellerRef={travellerRef}
        showDropdown={showTravellerDropdown}
        setShowDropdown={setShowTravellerDropdown}
        travellers={travellers}
        totalTravellers={totalTravellers}
        travellerLimits={travellerLimits}
        travellerMessage={travellerMessage}
        cabinClass={cabinClass}
        setCabinClass={setCabinClass}
        updateTraveller={updateTraveller}
      />

    </div>
  );
}