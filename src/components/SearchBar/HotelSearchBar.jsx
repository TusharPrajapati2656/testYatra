import { useState, useRef, useEffect } from "react";
import { defaultHotelSearch } from "../../booking/shared/bookingData";
import ServiceNavbar from "./common/SearchBar/ServiceNavbar";
import PopularSuggestions from "./common/popular/PopularSuggestions";
import "./HotelSearchBar.css";
import { useNavigate } from "react-router-dom";

import { Calendar } from "./common/SearchFields";

import useHotelSearch from "../../hooks/useHotelSearch";
import api from "../../services/api";

const CITIES = [
  { city: "New Delhi", country: "India", state: "Delhi", properties: 2341 },
  { city: "Mumbai", country: "India", state: "Maharashtra", properties: 1856 },
  { city: "Bangalore", country: "India", state: "Karnataka", properties: 1523 },
  { city: "Hyderabad", country: "India", state: "Telangana", properties: 892 },
  { city: "Chennai", country: "India", state: "Tamil Nadu", properties: 756 },
  { city: "Kolkata", country: "India", state: "West Bengal", properties: 634 },
  { city: "Pune", country: "India", state: "Maharashtra", properties: 987 },
  { city: "Ahmedabad", country: "India", state: "Gujarat", properties: 521 },
  { city: "Jaipur", country: "India", state: "Rajasthan", properties: 798 },
  { city: "Goa", country: "India", state: "Goa", properties: 1205 },
  {
    city: "Manali",
    country: "India",
    state: "Himachal Pradesh",
    properties: 543,
  },
  {
    city: "Shimla",
    country: "India",
    state: "Himachal Pradesh",
    properties: 412,
  },
  { city: "Udaipur", country: "India", state: "Rajasthan", properties: 521 },
  { city: "Kochi", country: "India", state: "Kerala", properties: 678 },
  {
    city: "Darjeeling",
    country: "India",
    state: "West Bengal",
    properties: 356,
  },
]; 

import goaIcon from "../../assets/icons/goa.png";
import manaliIcon from "../../assets/icons/manali.png";
import jaipurIcon from "../../assets/icons/jaipur.png";
import udaipurIcon from "../../assets/icons/udaipur.png";

const POPULAR_DESTINATIONS = [
  {
    city: "Goa",
    country: "India",
    fromName: "Delhi",
    toName: "Goa",
    image: goaIcon,
    subIcon: "🏨",
    subText: "Beach Resorts & Stays",
  },
  {
    city: "Manali",
    country: "India",
    fromName: "Delhi",
    toName: "Manali",
    image: manaliIcon,
    subIcon: "🏔️",
    subText: "Mountain View Hotels",
  },
  {
    city: "Jaipur",
    country: "India",
    fromName: "Delhi",
    toName: "Jaipur",
    image: jaipurIcon,
    subIcon: "🏰",
    subText: "Heritage Luxury Stays",
  },
  {
    city: "Udaipur",
    country: "India",
    fromName: "Mumbai",
    toName: "Udaipur",
    image: udaipurIcon,
    subIcon: "🕌",
    subText: "Lake View Villas",
  },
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
}) {
  const navigate = useNavigate();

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
    CITIES.find((item) => item.city === initialSearch.city) || CITIES[0],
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
  const [apiCities, setApiCities] = useState([]);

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

  const filteredCities = (apiCities.length ? apiCities : CITIES).filter(
    (c) =>
      c.city.toLowerCase().includes(cityQuery.toLowerCase()) ||
      c.state.toLowerCase().includes(cityQuery.toLowerCase()),
  );

  useEffect(() => {
    if (cityQuery.trim().length < 2) return setApiCities([]);
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/api/hotels/cities", { params: { query: cityQuery } });
        setApiCities((data.cities || []).map((item) => ({ city: item.city_name, cityId: String(item.city_id), country: item.country, state: item.state_province || "", properties: "" })));
      } catch { setApiCities([]); }
    }, 250);
    return () => clearTimeout(timer);
  }, [cityQuery]);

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

  const formatDate = (val) => {
    if (!val) return "";
    const d = new Date(val);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    return `${day}-${month}-${d.getFullYear()}`;
  };

  const getDateParts = (val) => {
    if (!val) return { big: "Select Date", sub: "" };
    const d = new Date(val);
    if (isNaN(d.getTime())) return { big: "Select Date", sub: "" };
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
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
    const day = String(d.getDate()).padStart(2, "0");
    const month = months[d.getMonth()];
    const yearShort = String(d.getFullYear()).slice(-2);
    const dayName = days[d.getDay()];
    return {
      big: `${day} ${month}'${yearShort}`,
      sub: dayName,
    };
  };

  const getMonthDayName = (val) => {
    if (!val) return "";
    const d = new Date(val);
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    return `${days[d.getDay()]}`;
  };

  const handleSearch = async () => {
    // A city id is mandatory for travel_backend. The initial city is a UI
    // default, so resolve it here too (the user need not re-select it).
    let selectedCity = city;
    if (!selectedCity.cityId) {
      try {
        const { data } = await api.get("/api/hotels/cities", { params: { query: selectedCity.city } });
        const match = (data.cities || []).find((item) => item.city_name.toLowerCase() === selectedCity.city.toLowerCase()) || data.cities?.[0];
        if (match) selectedCity = { ...selectedCity, cityId: String(match.city_id), country: match.country || selectedCity.country, state: match.state_province || selectedCity.state };
      } catch {
        // Hotel results will show the API error if the backend is unavailable.
      }
    }
    const searchData = {
      city: selectedCity.city,
      cityId: selectedCity.cityId,
      country: selectedCity.country,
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
          STAY {rooms} Room{rooms > 1 ? "s" : ""}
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
              {filteredCities.map((c, idx) => (
                <div
                  key={idx}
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
                        {c.state} • {c.properties} properties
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
              {getDateParts(checkIn).big}
            </div>
            <div className="hsb-sub-value">
              {getDateParts(checkIn).sub}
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
              {getDateParts(checkOut).big}
            </div>
            <div className="hsb-sub-value">
              {getDateParts(checkOut).sub}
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
        <PopularSuggestions
          label="Popular"
          items={POPULAR_DESTINATIONS}
          variant="card"
          rowClassName="popular-location"
          itemClassName="fsb-popular-card"
          getKey={(dest, i) => i}
          getLabel={(dest) => `${dest.fromName} → ${dest.toName}`}
          getSubtitle={(dest) => dest.subText}
          getIcon={(dest) => dest.image}
          onSelect={(dest) => {
            const found = CITIES.find((c) => c.city === dest.city);
            if (found) setCity(found);
          }}
        />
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
