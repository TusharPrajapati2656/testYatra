import React from "react";
import { defaultHotelSearch } from "../../booking/shared/bookingData";
import ServiceNavbar from "./common/SearchBar/ServiceNavbar";
import "./common.css";
import "./HotelSearchBar.css";

import { CityField, DateField, RoomsGuestsField } from "./common/SearchFields";
import OptionPillGroup from "./common//OptionPillGroup/OptionPillGroup";
import PopularSuggestions from "./common/PopularSuggestions/PopularSuggestions";
import SearchButton from "./common/SearchButton";
import Calendar from "./common/SearchFields/Calendar";

import useHotelSearch from "./hooks/useHotelSearch";
import { HOTEL_CITIES, HOTEL_POPULAR_DESTINATIONS } from "./data/hotelCities";
import { HOTEL_PRICE_RANGES } from "./data/hotelPriceRanges";
import { formatDateDDMMYYYY, getDayName } from "./utils/dateHelpers";

/**
 * HotelSearchBar Component
 * Renders the hotel search bar with customizable city, date ranges, room/guest configuration, and price filters.
 *
 * @param {Object} props
 * @param {Object} [props.initialSearch=defaultHotelSearch] - Initial search state defaults.
 * @param {Function} [props.onSearch] - Callback triggered upon executing search.
 */
export default function HotelSearchBar({
  initialSearch = defaultHotelSearch,
  onSearch,
}) {
  const search = useHotelSearch({ initialSearch, cities: HOTEL_CITIES });
  const {
    city,
    setCity,
    checkIn,
    checkOut,
    rooms,
    adults,
    children,
    priceRange,
    setPriceRange,
    groupDeals,
    setGroupDeals,

    showCityDropdown,
    setShowCityDropdown,
    showRoomsGuestsDropdown,
    setShowRoomsGuestsDropdown,
    showPriceDropdown,
    setShowPriceDropdown,
    showCheckInCalendar,
    setShowCheckInCalendar,
    showCheckOutCalendar,
    setShowCheckOutCalendar,

    cityQuery,
    setCityQuery,
    filteredCities,

    cityRef,
    roomsGuestsRef,
    priceRef,
    startDateRef,
    endDateRef,

    handleCheckInSelect,
    handleCheckOutSelect,
    updateRooms,
    updateAdults,
    updateChildren,
    handleSearch,
  } = search;

  // Options for room types / deal modes
  const roomTypeOptions = [
    {
      key: "standard",
      value: false,
      label: `Upto ${rooms} Room${rooms > 1 ? "s" : ""}`,
    },
    {
      key: "group",
      value: true,
      label: (
        <>
          Group Deals <span className="hsb-new-badge">new</span>
        </>
      ),
    },
  ];

  // Options list for the Price Dropdown including the default 'Any Price'
  const priceOptions = [
    { label: "Any Price", min: 0, max: Infinity, isAny: true },
    ...HOTEL_PRICE_RANGES,
  ];

  // Quick selection handler for popular destinations
  const handlePopularDestination = (dest) => {
    const found = HOTEL_CITIES.find((c) => c.city === dest.city);
    if (found) {
      setCity(found);
    } else {
      setCity({ city: dest.city, country: dest.country, cityId: "" });
    }
  };

  return (
    <div className="landing-card">
      {/* TOP NAVIGATION */}
      <ServiceNavbar activeTab="hotels" />

      {/* HOTEL OPTIONS (Standard / Group Deals) */}
      <OptionPillGroup
        options={roomTypeOptions}
        value={groupDeals}
        onChange={setGroupDeals}
        name="hotelType"
        ariaLabel="Room type"
        getOptionValue={(opt) => opt.value}
        classNames={{ row: "hsb-hotel-options" }}
      />

      {/* MAIN SEARCH FIELDS CONTAINER */}
      <div className="common-fields-outer">
        {/* CITY SELECTION FIELD */}
        <CityField
          label="City, Property Name Or Location"
          value={city}
          getTitle={(c) => c?.city || ""}
          getSubtitle={(c) =>
            c ? `${c.state ? `${c.state}, ` : ""}${c.country || ""}` : ""
          }
          query={cityQuery}
          setQuery={setCityQuery}
          placeholder="Search city or property..."
          items={filteredCities}
          getItemKey={(c, idx) => c.cityId || c.city || idx}
          renderItem={(c) => (
            <div className="hsb-drop-row">
              <div>
                <div className="hsb-drop-city">{c.city}</div>
                <div className="hsb-drop-sub">
                  {c.state} • {c.properties || 120} properties
                </div>
              </div>
            </div>
          )}
          showDropdown={showCityDropdown}
          fieldRef={cityRef}
          onClick={() => {
            setShowCityDropdown(true);
            setCityQuery("");
          }}
          onSelect={(c) => {
            setCity({
              ...c,
              cityId: String(c.cityId || c.id || ""),
            });
            setShowCityDropdown(false);
          }}
          classNames={{
            label: "common-field-label",
            value: "common-big-city",
            subtitle: "common-sub-city",
            dropdown: "fsb-dropdown",
            dropdownInput: "fsb-dropdown-input",
            dropdownItem: "fsb-dropdown-item",
          }}
        />

        {/* CHECK-IN DATE FIELD WITH CALENDAR COMPONENT */}
        <DateField
          label="Check-In"
          value={checkIn}
          subtitle={checkIn ? getDayName(checkIn) : ""}
          placeholder="Select Date"
          showCalendar={showCheckInCalendar}
          setShowCalendar={setShowCheckInCalendar}
          onDateSelect={handleCheckInSelect}
          minDate={new Date().toISOString().split("T")[0]}
          fieldRef={startDateRef}
          CalendarComponent={Calendar}
          classNames={{
            cell: "common-field-cell hsb-date-cell",
            inner: "common-field-inner hsb-date-label",
            label: "common-field-label",
            value: "common-big-city",
            subtitle: "common-sub-city",
            addLabel: "common-big-city",
            dropdown: "fsb-dropdown fsb-calendar-dropdown",
          }}
        />

        {/* CHECK-OUT DATE FIELD WITH CALENDAR COMPONENT */}
        <DateField
          label="Check-Out"
          value={checkOut}
          subtitle={checkOut ? getDayName(checkOut) : ""}
          placeholder="Select Date"
          showCalendar={showCheckOutCalendar}
          setShowCalendar={setShowCheckOutCalendar}
          onDateSelect={handleCheckOutSelect}
          minDate={checkIn}
          fieldRef={endDateRef}
          CalendarComponent={Calendar}
          classNames={{
            cell: "common-field-cell hsb-date-cell",
            inner: "common-field-inner hsb-date-label",
            label: "common-field-label",
            value: "common-big-city",
            subtitle: "common-sub-city",
            addLabel: "common-big-city",
            dropdown: "fsb-dropdown fsb-calendar-dropdown",
          }}
        />

        {/* ROOMS & GUESTS FIELD */}
        <RoomsGuestsField
          fieldRef={roomsGuestsRef}
          rooms={rooms}
          adults={adults}
          childrenCount={children}
          onRoomsChange={updateRooms}
          onAdultsChange={updateAdults}
          onChildrenChange={updateChildren}
          adultsSub="18+ yrs"
          childrenSub="2-17 yrs"
          showDropdown={showRoomsGuestsDropdown}
          setShowDropdown={setShowRoomsGuestsDropdown}
        />

        {/* PRICE RANGE DROPDOWN */}
        <div ref={priceRef} className="common-field-cell">
          <div
            className="common-field-inner"
            onClick={() => setShowPriceDropdown((isOpen) => !isOpen)}
          >
            <div className="common-field-label">Price Per Night</div>
            <div className="common-big-city">
              {priceRange ? priceRange.label : "Any Price"}
            </div>
            <div className="common-sub-city">Select price range</div>
          </div>

          {showPriceDropdown && (
            <div className="fsb-dropdown hsb-price-dropdown">
              <div className="hsb-price-options">
                {priceOptions.map((range) => {
                  const isActive = range.isAny
                    ? !priceRange
                    : priceRange?.label === range.label;

                  return (
                  <button
                    key={range.label}
                    type="button"
                    className={`hsb-price-option ${
                      isActive ? "hsb-price-active" : ""
                    }`}
                    onClick={() => {
                      setPriceRange(range.isAny ? null : range);
                      setShowPriceDropdown(false);
                    }}
                  >
                    {range.label}
                  </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* POPULAR DESTINATIONS & SEARCH ACTION */}
      <div className="common-bottom-section">
        <PopularSuggestions
          items={HOTEL_POPULAR_DESTINATIONS}
          getLabel={(dest) => dest.city}
          getKey={(dest, i) => i}
          onSelect={handlePopularDestination}
          rowClassName="common-popular-row"
          itemClassName="common-popular-btn"
        />

        <SearchButton
          onSearch={() => handleSearch(onSearch)}
          label="Search Hotels"
          classNames={{
            wrapper: "common-searching-btn",
            button: "hsb-search-btn",
            icon: "hsb-search-icon",
          }}
        />
      </div>
    </div>
  );
}
