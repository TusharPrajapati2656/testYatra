import { useState, useRef, useEffect } from "react";
import { defaultHotelSearch } from "../../booking/shared/bookingData";
import ServiceNavbar from "./common/SearchBar/ServiceNavbar";
import "./HotelSearchBar.css";
import { useNavigate } from "react-router-dom";

import { Calendar } from "./common/SearchFields";

import useHotelSearch from "../../hooks/useHotelSearch";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const DEFAULT_CITY = {
  id: "130443",
  city: "New Delhi",
  state: "DELHI",
  country: "India",
};

function toCity(row) {
  return {
    id: String(row.city_id),
    city: row.city_name,
    state: row.state_province || "",
    country: row.country,
  };
}

// Debounced live city search against the real backend (Supabase-backed
// hotel_cities table) — no bundled city list.
function useHotelCitySuggestions(query) {
  const [results, setResults] = useState([]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(() => {
      api
        .get("/hotels/cities", { params: { query: trimmed } })
        .then(({ data }) => setResults((data?.cities || []).map(toCity)))
        .catch(() => setResults([]));
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return results;
}

const POPULAR_DESTINATIONS = [
  { city: "Goa", country: "India" },
  { city: "Manali", country: "India" },
  { city: "Jaipur", country: "India" },
  { city: "Udaipur", country: "India" },
];

const PRICE_RANGES = [
  { label: "₹0 - ₹1500", min: 0, max: 1500 },
  { label: "₹1500 - ₹2500", min: 1500, max: 2500 },
  { label: "₹2500 - ₹5000", min: 2500, max: 5000 },
  { label: "₹5000+", min: 5000, max: Infinity },
];

export default function HotelSearchBar({
  initialSearch = defaultHotelSearch,
  onSearch,
  compact = false,
}) {
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();

  const search = useHotelSearch();
  const {
    showCheckInCalendar,
    setShowCheckInCalendar,

    showCheckOutCalendar,
    setShowCheckOutCalendar,

    startDateRef,
    endDateRef,
  } = search;

  const [city, setCity] = useState(
    initialSearch.cityId
      ? { id: initialSearch.cityId, city: initialSearch.city, state: "", country: initialSearch.country }
      : DEFAULT_CITY,
  );
  const [checkIn, setCheckIn] = useState(initialSearch.checkIn);
  const [checkOut, setCheckOut] = useState(initialSearch.checkOut);
  const [rooms, setRooms] = useState(initialSearch.rooms);
  const [adults, setAdults] = useState(initialSearch.adults);
  const [children, setChildren] = useState(initialSearch.children);
  const [priceRange, setPriceRange] = useState(initialSearch.priceRange);
  const [roomType, setRoomType] = useState(initialSearch.roomType);
  const [groupDeals, setGroupDeals] = useState(initialSearch.groupDeals);

  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [showRoomsGuestsDropdown, setShowRoomsGuestsDropdown] = useState(false);
  const [showPriceDropdown, setShowPriceDropdown] = useState(false);

  const [cityQuery, setCityQuery] = useState("");

  const cityRef = useRef(null);
  const roomsGuestsRef = useRef(null);
  const priceRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (cityRef.current && !cityRef.current.contains(e.target))
        setShowCityDropdown(false);
      if (roomsGuestsRef.current && !roomsGuestsRef.current.contains(e.target))
        setShowRoomsGuestsDropdown(false);
      if (priceRef.current && !priceRef.current.contains(e.target))
        setShowPriceDropdown(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Re-seed local field state whenever the active search changes elsewhere
  // (e.g. the compact bar on the results page reflecting a fresh search) —
  // same pattern as useFlightSearch's initialSearch effect.
  useEffect(() => {
    if (!initialSearch) return;
    setCity(
      initialSearch.cityId
        ? { id: initialSearch.cityId, city: initialSearch.city, state: "", country: initialSearch.country }
        : DEFAULT_CITY,
    );
    setCheckIn(initialSearch.checkIn);
    setCheckOut(initialSearch.checkOut);
    setRooms(initialSearch.rooms);
    setAdults(initialSearch.adults);
    setChildren(initialSearch.children);
    setPriceRange(initialSearch.priceRange);
    setRoomType(initialSearch.roomType);
    setGroupDeals(initialSearch.groupDeals);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSearch]);

  const filteredCities = useHotelCitySuggestions(cityQuery);

  const totalGuests = adults + children;

  const handleCheckInSelect = (newDate) => {
    setCheckIn(newDate);
    setShowCheckInCalendar(false);
    if (new Date(newDate) >= new Date(checkOut)) {
      const nextDay = new Date(newDate);
      nextDay.setDate(nextDay.getDate() + 1);
      const formattedDate = `${nextDay.getFullYear()}-${String(nextDay.getMonth() + 1).padStart(2, "0")}-${String(nextDay.getDate()).padStart(2, "0")}`;
      setCheckOut(formattedDate);
    }
  };

  const handleCheckOutSelect = (newDate) => {
    setCheckOut(newDate);
    setShowCheckOutCalendar(false);
  };

  const updateRooms = (delta) => {
    setRooms((prev) => Math.max(1, Math.min(4, prev + delta)));
  };

  const updateAdults = (delta) => {
    setAdults((prev) => Math.max(1, Math.min(8, prev + delta)));
  };

  const updateChildren = (delta) => {
    setChildren((prev) => Math.max(0, Math.min(4, prev + delta)));
  };

  // Month in front of the date, both rendered inside .hsb-big-value so they
  // share the same font/weight — e.g. "Jul 28".
  const formatMonthDay = (val) => {
    if (!val) return "";
    const d = new Date(val);
    const month = d.toLocaleString("en-US", { month: "short" });
    const day = String(d.getDate()).padStart(2, "0");
    return `${month} ${day}`;
  };

  const formatWeekdayYear = (val) => {
    if (!val) return "";
    const d = new Date(val);
    const weekday = d.toLocaleString("en-US", { weekday: "short" });
    return `${weekday}, ${d.getFullYear()}`;
  };

  const handleSearch = () => {
    if (!user) {
      alert("Please login to search hotels.");
      openAuth("login");
      return;
    }

    const searchData = {
      city: city.city,
      cityId: city.id,
      cityName: city.city,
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

  const selectPopularDestination = (name) => {
    api
      .get("/hotels/cities", { params: { query: name } })
      .then(({ data }) => {
        const match = (data?.cities || []).find(
          (c) => c.city_name.toLowerCase() === name.toLowerCase(),
        );
        if (match) setCity(toCity(match));
      })
      .catch(() => {});
  };

  // Shared between the full home-page card and the compact "Modify Search"
  // bar used on the results page, so the two never drift out of sync.
  const fieldsRow = (
    <div className="common-fields-outer">
      {/* CITY */}
      <div ref={cityRef} className="common-field-cell">
        <div
          className="common-field-inner"
          onClick={() => {
            setShowCityDropdown(true);
            setCityQuery("");
          }}
        >
          <div className="hsb-field-label">
            City, Property Name Or Location
          </div>
          <div className="hsb-big-value">{city.city}</div>
          <div className="hsb-sub-value">
            {city.state}, {city.country}
          </div>
        </div>
        {showCityDropdown && (
          <div className="hsb-dropdown">
            <input
              autoFocus
              className="hsb-dropdown-input"
              placeholder="Search city or property..."
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
            />
            {filteredCities.map((c) => (
              <div
                key={c.id}
                className="hsb-dropdown-item"
                onClick={() => {
                  setCity(c);
                  setShowCityDropdown(false);
                }}
              >
                <div className="hsb-drop-row">
                  <div>
                    <div className="hsb-drop-city">{c.city}</div>
                    <div className="hsb-drop-sub">
                      {[c.state, c.country].filter(Boolean).join(", ")}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CHECK-IN */}
      <div ref={startDateRef} className="common-field-cell hsb-date-cell">
        <div
          className="common-field-inner hsb-date-label"
          onClick={() => setShowCheckInCalendar((v) => !v)}
        >
          <div className="hsb-field-label">Check-In</div>
          <div className="hsb-big-value">
            {checkIn ? formatMonthDay(checkIn) : "Select Date"}
          </div>
          <div className="hsb-sub-value">
            {checkIn ? formatWeekdayYear(checkIn) : ""}
          </div>
        </div>
        {showCheckInCalendar && (
          <div className="fsb-dropdown fsb-calendar-dropdown">
            <Calendar
              selectedDate={checkIn}
              onDateSelect={handleCheckInSelect}
              minDate={new Date().toISOString().split("T")[0]}
            />
          </div>
        )}
      </div>

      {/* CHECK-OUT */}
      <div ref={endDateRef} className="common-field-cell hsb-date-cell">
        <div
          className="common-field-inner hsb-date-label"
          onClick={() => setShowCheckOutCalendar((v) => !v)}
        >
          <div className="hsb-field-label">Check-Out</div>
          <div className="hsb-big-value">
            {checkOut ? formatMonthDay(checkOut) : "Select Date"}
          </div>
          <div className="hsb-sub-value">
            {checkOut ? formatWeekdayYear(checkOut) : ""}
          </div>
        </div>
        {showCheckOutCalendar && (
          <div className="fsb-dropdown fsb-calendar-dropdown">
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
                  <button className="hsb-counter-btn" onClick={() => updateRooms(1)}>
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
                  <button className="hsb-counter-btn" onClick={() => updateAdults(1)}>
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
                  <button className="hsb-counter-btn" onClick={() => updateChildren(1)}>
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
  );

  if (compact) {
    return (
      <div className="hsb-card hsb-card-compact">
        {/* TOP NAV — lets you jump straight to another vertical (Flights,
            Cabs, ...) without going back to the home page first. */}
        <ServiceNavbar activeTab="hotels" />

        {fieldsRow}
        <div className="hbs-searching-btn justify-content-center">
          <button className="hsb-search-btn" onClick={handleSearch}>
            <i className="bi bi-search hsb-search-icon" aria-hidden="true" />
            Modify Search
          </button>
        </div>
      </div>
    );
  }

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
      {fieldsRow}

      {/* POPULAR DESTINATIONS + SEARCH */}
      <div className="hsb-popular-row">
        <div className="popular-location">
          <span className="common-section-label">Popular</span>
          {POPULAR_DESTINATIONS.map((dest, i) => (
            <button
              key={i}
              className="common-fare-btn"
              onClick={() => selectPopularDestination(dest.city)}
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
