import CityField from "./CityField";
import SwapButton from "./SwapButton";
import DateField from "./DateField";
import TravellerField from "./TravellerField";

import "./SearchFields.css";

export default function SearchFields({
  /* From */
  from,
  fromQuery,
  setFromQuery,
  filteredFrom,
  isLoadingFrom,
  showFromDropdown,
  setShowFromDropdown,
  setFrom,
  fromRef,

  /* To */
  to,
  toQuery,
  setToQuery,
  filteredTo,
  isLoadingTo,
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
  cabinClass,
  setCabinClass,
  showTravellerDropdown,
  setShowTravellerDropdown,
  updateTraveller,

  /* Utils */
  formatDate,
}) {
  return (
    <div className="common-fields-outer">

      <CityField
        label="From"
        city={from}
        query={fromQuery}
        setQuery={setFromQuery}
        placeholder="Search city or airport..."
        items={filteredFrom}
        isLoading={isLoadingFrom}
        showDropdown={showFromDropdown}
        setShowDropdown={setShowFromDropdown}
        fieldRef={fromRef}
        onClick={() => {
          setShowFromDropdown(true);
          setFromQuery(from.city);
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
        isLoading={isLoadingTo}
        showDropdown={showToDropdown}
        setShowDropdown={setShowToDropdown}
        fieldRef={toRef}
        onClick={() => {
          setShowToDropdown(true);
          setToQuery(to.city);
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
        minDate={departure}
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

      <TravellerField
        travellerRef={travellerRef}
        showDropdown={showTravellerDropdown}
        setShowDropdown={setShowTravellerDropdown}
        travellers={travellers}
        totalTravellers={totalTravellers}
        cabinClass={cabinClass}
        setCabinClass={setCabinClass}
        updateTraveller={updateTraveller}
      />

    </div>
  );
}
