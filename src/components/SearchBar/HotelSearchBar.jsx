import { useState, useRef, useEffect } from "react";
import useHotelSearch from "../../hooks/useHotelSearch";

import {
  Calendar,
  CityField,
  DateField,
  Dropdown,
} from "./common/SearchFields/components/common/SearchFields";

import CounterDropdown from "./common/components/common/SearchFields/";

import { defaultHotelSearch } from "../../booking/shared/bookingData";
import ServiceNavbar from "./common/SearchBar/ServiceNavbar";
import "./HotelSearchBar.css";
import { useNavigate } from "react-router-dom";

export default function HotelSearchBar({
  initialSearch = defaultHotelSearch,
  onSearch,
}) {
  const navigate = useNavigate();

  const {
    city,
    setCity,

    cityQuery,
    setCityQuery,

    filteredCities,

    showCityDropdown,
    setShowCityDropdown,

    cityRef,

    showCheckInCalendar,
    setShowCheckInCalendar,

    checkInRef,

    handleCheckInSelect,

    formatDate,

    getMonthDayName,
  } = useHotelSearch(initialSearch);

  const [checkIn, setCheckIn] = useState(initialSearch.checkIn);
  const [checkOut, setCheckOut] = useState(initialSearch.checkOut);
  const [rooms, setRooms] = useState(initialSearch.rooms);
  const [adults, setAdults] = useState(initialSearch.adults);
  const [children, setChildren] = useState(initialSearch.children);
  const [priceRange, setPriceRange] = useState(initialSearch.priceRange);
  const [roomType, setRoomType] = useState(initialSearch.roomType);
  const [groupDeals, setGroupDeals] = useState(initialSearch.groupDeals);

  const [showRoomsGuestsDropdown, setShowRoomsGuestsDropdown] = useState(false);
  const [showPriceDropdown, setShowPriceDropdown] = useState(false);

  const roomsGuestsRef = useRef(null);
  const priceRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (roomsGuestsRef.current && !roomsGuestsRef.current.contains(e.target))
        setShowRoomsGuestsDropdown(false);
      if (priceRef.current && !priceRef.current.contains(e.target))
        setShowPriceDropdown(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const totalGuests = adults + children;
 
  const updateRooms = (delta) => {
    setRooms((prev) => Math.max(1, Math.min(4, prev + delta)));
  };

  const updateAdults = (delta) => {
    setAdults((prev) => Math.max(1, Math.min(8, prev + delta)));
  };

  const updateChildren = (delta) => {
    setChildren((prev) => Math.max(0, Math.min(4, prev + delta)));
  };

  const handleSearch = () => {
    const searchData = {
      city: city.city,
      country: city.country,
      checkIn,
      checkOut,
      rooms,
      adults,
      children,
      priceRange,
      roomType,
      groupDeals,
    };
    onSearch?.(searchData);
    navigate("/hotel-search-results", { state: searchData });
  };

  return (
    <div className="hsb-card">
      {/* TOP NAV */}
      <ServiceNavbar activeTab="hotels" />

      {/* HOTEL OPTIONS */}
      <div className="hsb-hotel-options">
        <label
          className={`common-radio-label ${!groupDeals ? "common-radio-active" : ""}`}
        >
          <input
            type="radio"
            name="hotelType"
            checked={!groupDeals}
            onChange={() => setGroupDeals(false)}
            className="hsb-radio-hidden"
          />
          <span className="hsb-option-circle" />
          Upto {rooms} Room{rooms > 1 ? "s" : ""}
        </label>

        <label
          className={`common-radio-label ${groupDeals ? "common-radio-active" : ""}`}
        >
          <input
            type="radio"
            name="hotelType"
            checked={groupDeals}
            onChange={() => setGroupDeals(true)}
            className="hsb-radio-hidden"
          />
          <span className="hsb-option-circle" />
          Group Deals
          <span className="hsb-new-badge">new</span>
        </label>
      </div>

      {/* FIELDS */}
      <div className="common-fields-outer">
        {/* CITY */}
        <div className="common-field-cell">
          <CityField
            label="City, Property Name Or Location"
            city={city}
            query={cityQuery}
            setQuery={setCityQuery}
            placeholder="Search city or property..."
            items={filteredCities}
            showDropdown={showCityDropdown}
            setShowDropdown={setShowCityDropdown}
            fieldRef={cityRef}
            onClick={() => {
              setShowCityDropdown(true);
              setCityQuery("");
            }}
            onSelect={(selectedCity) => {
              setCity(selectedCity);
              setShowCityDropdown(false);
            }}
          />
        </div>

        {/* CHECK-IN */}
        <div className="common-field-cell hsb-date-cell">
          <DateField
            label="Check-In"
            value={checkIn}
            placeholder="Select Date"
            subtitle={
              checkIn
                ? (() => {
                    const d = new Date(checkIn);

                    const months = [
                      "Jan",
                      "Feb",
                      "Mar",
                      "Apr",
                      "May",
                      "Jun",
                      "Jul",
                      "Aug",
                      "Sep",
                      "Oct",
                      "Nov",
                      "Dec",
                    ];

                    const days = [
                      "Sun",
                      "Mon",
                      "Tue",
                      "Wed",
                      "Thu",
                      "Fri",
                      "Sat",
                    ];

                    return `${months[d.getMonth()]} ${days[d.getDay()]}'${String(
                      d.getFullYear(),
                    ).slice(-2)}`;
                  })()
                : ""
            }
            showCalendar={showCheckInCalendar}
            setShowCalendar={setShowCheckInCalendar}
            onDateSelect={handleCheckInSelect}
            minDate={new Date().toISOString().split("T")[0]}
            fieldRef={checkInRef}
          />
        </div>

        {/* CHECK-OUT */}
        <div ref={checkOutRef} className="common-field-cell hsb-date-cell">
          <div
            className="common-field-inner hsb-date-label"
            onClick={() => setShowCheckOutCalendar((v) => !v)}
          >
            <div className="hsb-field-label">Check-Out</div>
            <div className="hsb-big-value">
              {checkOut ? formatDate(checkOut).split("-")[0] : "Select Date"}
            </div>
            <div className="hsb-sub-value">
              {checkOut
                ? `${formatDate(checkOut).split("-")[1]} ${getMonthDayName(checkOut).substring(0, 3)}'${checkOut.split("-")[0].slice(-2)}`
                : ""}
            </div>
          </div>
          {showCheckOutCalendar && (
            <div className="hsb-dropdown hsb-calendar-dropdown">
              <Calendar
                selectedDate={checkOut}
                onDateSelect={handleCheckOutSelect}
                minDate={checkIn}
              />
            </div>
          )}
        </div>

        {/* ROOMS & GUESTS */}
        <div ref={roomsGuestsRef} className="common-field-cell">
          <div
            className="common-field-inner"
            onClick={() => setShowRoomsGuestsDropdown((v) => !v)}
          >
            <div className="hsb-field-label">Rooms & Guests</div>
            <div className="hsb-rooms-guests-display">
              <span className="hsb-big-value">{rooms}</span>
              <span className="hsb-room-label">Room{rooms > 1 ? "s" : ""}</span>
            </div>
            <div className="hsb-sub-value">
              {totalGuests} Guest{totalGuests !== 1 ? "s" : ""}
            </div>
          </div>

          {showRoomsGuestsDropdown && (
            <div className="hsb-dropdown hsb-rooms-dropdown">
              <div className="hsb-rooms-section">
                <div className="hsb-counter-row">
                  <div>
                    <div className="hsb-counter-label">Rooms</div>
                    <div className="hsb-counter-sub">Max 4 rooms</div>
                  </div>
                  <div className="hsb-counter">
                    <button
                      className="hsb-counter-btn"
                      onClick={() => updateRooms(-1)}
                      aria-label="Decrease rooms"
                    >
                      -
                    </button>
                    <span className="hsb-counter-val">{rooms}</span>
                    <button
                      className="hsb-counter-btn"
                      onClick={() => updateRooms(1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="hsb-counter-row">
                  <div>
                    <div className="hsb-counter-label">Adults</div>
                    <div className="hsb-counter-sub">18+ yrs</div>
                  </div>
                  <div className="hsb-counter">
                    <button
                      className="hsb-counter-btn"
                      onClick={() => updateAdults(-1)}
                      aria-label="Decrease adults"
                    >
                      -
                    </button>
                    <span className="hsb-counter-val">{adults}</span>
                    <button
                      className="hsb-counter-btn"
                      onClick={() => updateAdults(1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="hsb-counter-row">
                  <div>
                    <div className="hsb-counter-label">Children</div>
                    <div className="hsb-counter-sub">2-17 yrs</div>
                  </div>
                  <div className="hsb-counter">
                    <button
                      className="hsb-counter-btn"
                      onClick={() => updateChildren(-1)}
                      aria-label="Decrease children"
                    >
                      -
                    </button>
                    <span className="hsb-counter-val">{children}</span>
                    <button
                      className="hsb-counter-btn"
                      onClick={() => updateChildren(1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <button
                className="hsb-apply-btn"
                onClick={() => setShowRoomsGuestsDropdown(false)}
              >
                Apply
              </button>
            </div>
          )}
        </div>

        {/* PRICE RANGE */}
        <div ref={priceRef} className="common-field-cell">
          <div
            className="common-field-inner"
            onClick={() => setShowPriceDropdown((v) => !v)}
          >
            <div className="hsb-field-label">Price Per Night</div>
            <div className="hsb-big-value">
              {priceRange ? priceRange.label : "Any Price"}
            </div>
            <div className="hsb-sub-value">Select price range</div>
          </div>
          {showPriceDropdown && (
            <div className="hsb-dropdown hsb-price-dropdown">
              <div className="hsb-price-options">
                <button
                  className={`hsb-price-option ${!priceRange ? "hsb-price-active" : ""}`}
                  onClick={() => {
                    setPriceRange(null);
                    setShowPriceDropdown(false);
                  }}
                >
                  Any Price
                </button>
                {PRICE_RANGES.map((range, idx) => (
                  <button
                    key={idx}
                    className={`hsb-price-option ${priceRange === range ? "hsb-price-active" : ""}`}
                    onClick={() => {
                      setPriceRange(range);
                      setShowPriceDropdown(false);
                    }}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* POPULAR DESTINATIONS + SEARCH */}
      <div className="hsb-popular-row">
        <div className="popular-location">
          <span className="common-section-label">Popular</span>
          {POPULAR_DESTINATIONS.map((dest, i) => (
            <button
              key={i}
              className="common-fare-btn"
              onClick={() => {
                const found = CITIES.find((c) => c.city === dest.city);
                if (found) setCity(found);
              }}
            >
              {dest.city}
            </button>
          ))}
        </div>
        <div className="hbs-searching-btn">
          <button className="hsb-search-btn" onClick={handleSearch}>
            <i className="bi bi-search hsb-search-icon" aria-hidden="true" />
            Search Hotels
          </button>
        </div>
      </div>
    </div>
  );
}
