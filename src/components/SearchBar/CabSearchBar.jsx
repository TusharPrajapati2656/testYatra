import { useState } from "react";
import ServiceNavbar from "./common/SearchBar/ServiceNavbar";
import { CityField, DateField, SwapButton } from "./common/SearchFields";
import OptionPillGroup from "./common/OptionPillGroup";
import PopularSuggestions from "./common/PopularSuggestions";
import SearchButton from "./common/SearchButton";
import SearchBenefitsBar from "./common/SearchBenefitsBar/SearchBenefitsBar";

import {
  cabLocations,
  cabPopularRoutes,
  cabRentalPackages,
  cabTripTypes,
  defaultCabSearch,
} from "../../pages/Cab/shared/cabData";
import "./common.css";
import "./CabSearchBar.css";

import useCabSearch, { TIME_SLOTS } from "./hooks/useCabSearch";
import { getDayName } from "./utils/dateHelpers";
import cityIcon from "../../assets/icons/city.png";
import calendarIcon from "../../assets/icons/calendar.png";
import watchIcon from "../../assets/icons/watch.png";

export default function CabSearchBar({
  initialSearch = defaultCabSearch,
  onSearch,
}) {
  const search = useCabSearch({
    initialSearch,
    locations: cabLocations,
    rentalPackages: cabRentalPackages,
    defaults: defaultCabSearch,
  });

  const {
    tripType,
    pickup,
    drop,
    pickupDate,
    pickupTime,
    returnDate,
    rentalPackage,
    setRentalPackage,
    isRental,
    isRoundTrip,

    pickupQuery,
    setPickupQuery,
    dropQuery,
    setDropQuery,
    showPickupDropdown,
    setShowPickupDropdown,
    showDropDropdown,
    setShowDropDropdown,
    showPickupCalendar,
    setShowPickupCalendar,
    showReturnCalendar,
    setShowReturnCalendar,
    showTimeDropdown,
    setShowTimeDropdown,

    error,

    pickupRef,
    dropRef,
    pickupDateRef,
    returnDateRef,
    timeRef,

    filteredPickupOptions,
    filteredDropOptions,

    handleSwap,
    handlePickupDateSelect,
    handleTripTypeChange,
    selectPickup,
    selectDrop,
    selectPickupTime,
    selectReturnDate,
    selectPopularRoute,
    handleSearch,
    formatDisplayTime,
    minDateToday,
  } = search;

  const [popularExpanded, setPopularExpanded] = useState(true);

  const locationSubtitle = (
    <>
      <i className="bi bi-geo-alt" aria-hidden="true" /> Address, landmark or airport
    </>
  );
  const dateSubtitle = (
    <>
      <i className="bi bi-calendar3" aria-hidden="true" /> Tap to change
    </>
  );

  const cabFieldClassNames = {
    label: "common-field-label",
    value: "common-big-city",
    subtitle: "common-sub-city",
    dropdown: "csb-dropdown",
    dropdownInput: "csb-dropdown-input",
    dropdownItem: "csb-dropdown-item",
    dropdownEmpty: "csb-dropdown-empty",
  };

  const cabDateClassNames = {
    cell: "common-field-cell csb-date-cell",
    inner: "common-field-inner csb-date-label",
    label: "common-field-label",
    value: "common-big-city",
    subtitle: "common-sub-city",
    addLabel: "common-big-city",
    dropdown: "fsb-dropdown fsb-calendar-dropdown",
  };

  return (
    <div className="landing-card">
      {/* SERVICE NAVBAR */}
      <ServiceNavbar activeTab="cabs" />

      {/* TRIP TYPE */}
      <OptionPillGroup
        options={cabTripTypes}
        value={tripType}
        onChange={handleTripTypeChange}
        name="cabTripType"
        ariaLabel="Cab trip type"
        getKey={(trip) => trip.key}
        getOptionValue={(trip) => trip.key}
        classNames={{ row: "csb-trip-row" }}
      />

      {/* FIELDS */}
      <div className="common-fields-outer">
        {/* PICKUP */}
        <CityField
          label="Pickup location"
          icon={cityIcon}
          value={pickup}
          getTitle={(v) => v || "Enter pickup"}
          getSubtitle={() => locationSubtitle}
          query={pickupQuery}
          setQuery={setPickupQuery}
          placeholder="Search pickup location..."
          items={filteredPickupOptions}
          getItemKey={(location) => location}
          renderItem={(location) => (
            <>
              <i className="bi bi-geo-alt-fill" aria-hidden="true" />
              {location}
            </>
          )}
          emptyMessage="No matching locations"
          showDropdown={showPickupDropdown}
          fieldRef={pickupRef}
          onClick={() => {
            setShowPickupDropdown(true);
            setPickupQuery("");
          }}
          onSelect={selectPickup}
          classNames={cabFieldClassNames}
          action={
            <SwapButton
              onClick={handleSwap}
              className="csb-swap"
              disabled={isRental}
              ariaLabel="Swap pickup and drop locations"
            />
          }
        />

        {/* DROP or RENTAL PACKAGE */}
        {isRental ? (
          <div className="common-field-cell">
            <div className="common-field-inner">
              <div className="common-field-label">
                <i className="bi bi-box-seam-fill" aria-hidden="true" />
                <span>Rental package</span>
              </div>
              <select
                className="common-big-city"
                value={rentalPackage}
                onChange={(event) => setRentalPackage(event.target.value)}
              >
                {cabRentalPackages.map((pkg) => (
                  <option key={pkg.key} value={pkg.key}>
                    {pkg.label}
                  </option>
                ))}
              </select>
              <div className="common-sub-city">
                Local rental, billed at package rate
              </div>
            </div>
          </div>
        ) : (
          <CityField
            label="Drop location"
            icon={cityIcon}
            value={drop}
            getTitle={(v) => v || "Enter drop"}
            getSubtitle={() => locationSubtitle}
            query={dropQuery}
            setQuery={setDropQuery}
            placeholder="Search drop location..."
            items={filteredDropOptions}
            getItemKey={(location) => location}
            renderItem={(location) => (
              <>
                <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                {location}
              </>
            )}
            emptyMessage="No matching locations"
            showDropdown={showDropDropdown}
            fieldRef={dropRef}
            onClick={() => {
              setShowDropDropdown(true);
              setDropQuery("");
            }}
            onSelect={selectDrop}
            classNames={cabFieldClassNames}
          />
        )}

        {/* PICKUP DATE */}
        <DateField
          label="Pickup date"
          icon={calendarIcon}
          value={pickupDate}
          subtitle={pickupDate ? getDayName(pickupDate) : dateSubtitle}
          placeholder="Select date"
          showCalendar={showPickupCalendar}
          setShowCalendar={setShowPickupCalendar}
          onDateSelect={handlePickupDateSelect}
          minDate={minDateToday}
          startDate={pickupDate}
          endDate={isRoundTrip ? returnDate : null}
          fieldRef={pickupDateRef}
          classNames={cabDateClassNames}
        />

        {/* PICKUP TIME */}
        <div ref={timeRef} className="common-field-cell csb-time-cell">
          <div
            className="common-field-inner csb-date-label"
            onClick={() => setShowTimeDropdown((visible) => !visible)}
          >
            <div className="common-field-label">
              <span className="common-field-icon">
                <img
                  src={watchIcon}
                  alt="Watch"
                  className="common-field-icon-img"
                />
              </span>
              <span>Pickup time</span>
            </div>
            <div className="common-big-city">{formatDisplayTime(pickupTime)}</div>
            <div className="common-sub-city">
              <i className="bi bi-clock" aria-hidden="true" /> 30 min slots
            </div>
          </div>
          {showTimeDropdown && (
            <div className="csb-dropdown csb-time-dropdown">
              {TIME_SLOTS.map((slot) => (
                <div
                  key={slot}
                  className={`csb-dropdown-item ${pickupTime === slot ? "csb-time-active" : ""}`}
                  onClick={() => selectPickupTime(slot)}
                >
                  {formatDisplayTime(slot)}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RETURN DATE (round-trip only) */}
        {isRoundTrip && (
          <DateField
            label="Return date"
            value={returnDate}
            subtitle={returnDate ? getDayName(returnDate) : dateSubtitle}
            placeholder="Select date"
            showCalendar={showReturnCalendar}
            setShowCalendar={setShowReturnCalendar}
            onDateSelect={selectReturnDate}
            minDate={pickupDate || minDateToday}
            startDate={pickupDate}
            endDate={returnDate}
            fieldRef={returnDateRef}
            classNames={cabDateClassNames}
          />
        )}
      </div>

      {error && (
        <p className="csb-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" /> {error}
        </p>
      )}

      {/* POPULAR ROUTES + SEARCH */}
      <div className="common-bottom-section">
        <PopularSuggestions
          items={cabPopularRoutes}
          getLabel={(route) => `${route.pickup.split(" ")[0]} → ${route.drop.split(" ")[0]}`}
          getKey={(route) => `${route.pickup}-${route.drop}`}
          onSelect={selectPopularRoute}
          rowClassName="common-popular-row"
          itemClassName="common-popular-btn"
        />

        <SearchButton
          onSearch={() => handleSearch(onSearch)}
          label="Search Cabs"
          classNames={{
            wrapper: "common-searching-btn",
            button: "csb-search-btn",
            icon: "csb-search-icon",
          }}
        />
      </div>
      <SearchBenefitsBar />
    </div>
  );
}
