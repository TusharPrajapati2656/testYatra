import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { defaultHotelSearch } from "../../booking/shared/bookingData";
import "./HotelSearchBar.css";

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

const NAV_TABS = [
  { id: "flights", label: "Flights", icon: "✈" },
  { id: "finds", label: "Hotels", icon: "🏨" },
  { id: "packages", label: "Packages", icon: "🗺" },
  { id: "visa", label: "Visa", icon: "Visa" },
  { id: "cabs", label: "Cabs", icon: "Cab" },
];

const TAB_ICONS = {
  flights: "bi-airplane",
  finds: "bi-building",
  hotels: "bi-building",
  packages: "bi-map",
  visa: "bi-passport",
  cabs: "bi-car-front",
};

// Calendar Component (Reusable)
function Calendar({ selectedDate, onDateSelect, minDate }) {
  const [currentMonth, setCurrentMonth] = useState(
    new Date(selectedDate || Date.now()),
  );

  useEffect(() => {
    if (selectedDate) {
      setCurrentMonth(new Date(selectedDate));
    }
  }, [selectedDate]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = (e) => {
    e.stopPropagation();
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
    );
  };

  const nextMonth = (e) => {
    e.stopPropagation();
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
    );
  };

  const isDateDisabled = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return new Date(dateStr) < new Date(minDate);
  };

  const handleDateClick = (day) => {
    if (isDateDisabled(day)) return;
    const newDate = new Date(year, month, day);
    const formattedDate = `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, "0")}-${String(newDate.getDate()).padStart(2, "0")}`;
    onDateSelect(formattedDate);
  };

  const dates = [];
  for (let i = 0; i < firstDay; i++) dates.push(null);
  for (let day = 1; day <= daysInMonth; day++) dates.push(day);

  return (
    <div className="hsb-calendar">
      <div className="hsb-calendar-header">
        <button onClick={prevMonth} aria-label="Previous month">
          <i className="bi bi-chevron-left" />
        </button>
        <span>
          {currentMonth.toLocaleString("default", { month: "long" })} {year}
        </span>
        <button onClick={nextMonth} aria-label="Next month">
          <i className="bi bi-chevron-right" />
        </button>
      </div>

      <div className="hsb-calendar-weekdays">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d} className="hsb-calendar-weekday">
            {d}
          </div>
        ))}
      </div>

      <div className="hsb-calendar-grid">
        {dates.map((day, i) =>
          day ? (
            <button
              key={i}
              className={`hsb-calendar-day ${
                selectedDate ===
                `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
                  ? "hsb-selected"
                  : ""
              } ${isDateDisabled(day) ? "hsb-disabled" : ""}`}
              onClick={() => handleDateClick(day)}
              disabled={isDateDisabled(day)}
            >
              {day}
            </button>
          ) : (
            <div key={i} className="hsb-calendar-empty" />
          ),
        )}
      </div>
    </div>
  );
}

export default function HotelSearchBar({
  initialSearch = defaultHotelSearch,
  onSearch,
}) {
  const navigate = useNavigate();

  const [activeNav, setActiveNav] = useState("finds");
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
  const [showCheckInCalendar, setShowCheckInCalendar] = useState(false);
  const [showCheckOutCalendar, setShowCheckOutCalendar] = useState(false);
  const [showRoomsGuestsDropdown, setShowRoomsGuestsDropdown] = useState(false);
  const [showPriceDropdown, setShowPriceDropdown] = useState(false);

  const [cityQuery, setCityQuery] = useState("");

  const cityRef = useRef(null);
  const checkInRef = useRef(null);
  const checkOutRef = useRef(null);
  const roomsGuestsRef = useRef(null);
  const priceRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (cityRef.current && !cityRef.current.contains(e.target))
        setShowCityDropdown(false);
      if (checkInRef.current && !checkInRef.current.contains(e.target))
        setShowCheckInCalendar(false);
      if (checkOutRef.current && !checkOutRef.current.contains(e.target))
        setShowCheckOutCalendar(false);
      if (roomsGuestsRef.current && !roomsGuestsRef.current.contains(e.target))
        setShowRoomsGuestsDropdown(false);
      if (priceRef.current && !priceRef.current.contains(e.target))
        setShowPriceDropdown(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const filteredCities = CITIES.filter(
    (c) =>
      c.city.toLowerCase().includes(cityQuery.toLowerCase()) ||
      c.state.toLowerCase().includes(cityQuery.toLowerCase()),
  );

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
    return `${days[d.getDay()]}`;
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
      <div className="hsb-nav-row">
        {NAV_TABS.map((tab) => (
          <button
            key={tab.id}
            className={`hsb-nav-tab ${activeNav === tab.id ? "hsb-nav-active" : ""}`}
            onClick={() => {
              setActiveNav(tab.id);
              if (tab.id === "flights") navigate("/");
              if (tab.id === "packages") navigate("/packages");
              if (tab.id === "visa") navigate("/visa");
              if (tab.id === "cabs") navigate("/cabs");
            }}
          >
            <i
              className={`bi ${TAB_ICONS[tab.id]} hsb-nav-icon`}
              aria-hidden="true"
            />
            {tab.label}
          </button>
        ))}
      </div>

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
        <div ref={checkInRef} className="common-field-cell hsb-date-cell">
          <div
            className="common-field-inner hsb-date-label"
            onClick={() => setShowCheckInCalendar((v) => !v)}
          >
            <div className="hsb-field-label">Check-In</div>
            <div className="hsb-big-value">
              {checkIn ? formatDate(checkIn).split("-")[0] : "Select Date"}
            </div>
            <div className="hsb-sub-value">
              {checkIn
                ? `${formatDate(checkIn).split("-")[1]} ${getMonthDayName(checkIn).substring(0, 3)}'${checkIn.split("-")[0].slice(-2)}`
                : ""}
            </div>
          </div>
          {showCheckInCalendar && (
            <div className="hsb-dropdown hsb-calendar-dropdown">
              <Calendar
                selectedDate={checkIn}
                onDateSelect={handleCheckInSelect}
                minDate={new Date().toISOString().split("T")[0]}
              />
            </div>
          )}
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
