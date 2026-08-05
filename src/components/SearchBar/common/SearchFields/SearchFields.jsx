import CityField from "./CityField";
import SwapButton from "./SwapButton";
import DateField from "./DateField";
import TravellerField from "./TravellerField";
import { getDayName } from "../../utils/dateHelpers";
import cityIcon from "../../../../assets/icons/city.png";
import calendarIcon from "../../../../assets/icons/calendar.png";
import guestIcon from "../../../../assets/icons/guest.png";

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
  cabinClass,
  setCabinClass,
  showTravellerDropdown,
  setShowTravellerDropdown,
  updateTraveller,

}) {
  return (
    <div className="common-fields-outer">

      <CityField
        label="From"
        icon={cityIcon}
        value={from}
        query={fromQuery}
        setQuery={setFromQuery}
        placeholder="Search city or airport..."
        items={filteredFrom}
        showDropdown={showFromDropdown}
        fieldRef={fromRef}
        onClick={() => {
          setShowFromDropdown(true);
          setFromQuery("");
        }}
        onSelect={(city) => {
          setFrom(city);
          setShowFromDropdown(false);
        }}
        getItemKey={(city) => city.code}
        action={<SwapButton onClick={swapCities} />}
      />

      <CityField
        label="To"
        icon={cityIcon}
        value={to}
        query={toQuery}
        setQuery={setToQuery}
        placeholder="Search city or airport..."
        items={filteredTo}
        showDropdown={showToDropdown}
        fieldRef={toRef}
        onClick={() => {
          setShowToDropdown(true);
          setToQuery("");
        }}
        onSelect={(city) => {
          setTo(city);
          setShowToDropdown(false);
        }}
        getItemKey={(city) => city.code}
      />

      <DateField
        label="Departure"
        icon={calendarIcon}
        value={departure}
        subtitle={departure ? getDayName(departure) : "Flexible fares enabled"}
        placeholder="Select Date"
        showCalendar={showDepartureCalendar}
        setShowCalendar={setShowDepartureCalendar}
        onDateSelect={handleDepartureSelect}
        minDate={new Date().toISOString().split("T")[0]}
        startDate={departure}
        endDate={tripType === "round-trip" ? returnDate : null}
        fieldRef={startDateRef}
      />

      <DateField
        label="Return"
        icon={calendarIcon}
        value={tripType === "round-trip" ? returnDate : null}
        subtitle={
          tripType === "round-trip" && returnDate
            ? getDayName(returnDate)
            : tripType === "round-trip"
            ? "Best return matrix"
            : "Click to add return"
        }
        placeholder="+ Add Date"
        showCalendar={showReturnCalendar}
        setShowCalendar={setShowReturnCalendar}
        onDateSelect={handleReturnSelect}
        minDate={departure}
        startDate={departure}
        endDate={tripType === "round-trip" ? returnDate : null}
        fieldRef={endDateRef}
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
        icon={guestIcon}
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
