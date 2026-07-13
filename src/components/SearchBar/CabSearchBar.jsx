import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  cabLocations,
  cabPopularRoutes,
  cabRentalPackages,
  cabTripTypes,
  defaultCabSearch,
} from "../../pages/Cab/shared/cabData";
import "./CabSearchBar.css";

// Service navbar - kept consistent with FlightSearchBar / HotelSearchBar so
// switching verticals from any search bar feels identical across the app.
const NAV_TABS = [
  { id: "flights", label: "Flights", icon: "✈" },
  { id: "hotels", label: "Hotels", icon: "🏨" },
  { id: "packages", label: "Packages", icon: "🗺" },
  { id: "visa", label: "Visa", icon: "Visa" },
  { id: "cabs", label: "Cabs", icon: "Cab" },
];

const TAB_ICONS = {
  flights: "bi-airplane",
  hotels: "bi-building",
  packages: "bi-map",
  visa: "bi-passport",
  cabs: "bi-car-front",
};

const TAB_ROUTES = {
  flights: "/",
  hotels: "/hotels",
  packages: "/packages",
  visa: "/visa",
  cabs: "/cabs",
};

// 30-minute increments, e.g. 00:00, 00:30 ... 23:30
const TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
  const hours = String(Math.floor(i / 2)).padStart(2, "0");
  const minutes = i % 2 === 0 ? "00" : "30";
  return `${hours}:${minutes}`;
});

const formatDisplayDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = date.toLocaleString("default", { month: "short" });
  return `${day} ${month} '${String(date.getFullYear()).slice(-2)}`;
};

const formatDisplayTime = (value) => {
  if (!value) return "Select time";
  const [hourStr, minute] = value.split(":");
  const hour = Number(hourStr);
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${period}`;
};

const toISODate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;

// Reusable inline month calendar (mirrors the calendar used by HotelSearchBar
// / FlightSearchBar so the date-picking UX is identical across verticals).
function Calendar({ selectedDate, onDateSelect, minDate }) {
  const [currentMonth, setCurrentMonth] = useState(
    new Date(selectedDate || minDate || Date.now()),
  );

  useEffect(() => {
    if (selectedDate) setCurrentMonth(new Date(selectedDate));
  }, [selectedDate]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const goToPrevMonth = (event) => {
    event.stopPropagation();
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
    );
  };

  const goToNextMonth = (event) => {
    event.stopPropagation();
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
    );
  };

  const isDateDisabled = (day) => {
    if (!minDate) return false;
    const candidate = new Date(year, month, day);
    const min = new Date(minDate);
    min.setHours(0, 0, 0, 0);
    candidate.setHours(0, 0, 0, 0);
    return candidate < min;
  };

  const handleDateClick = (day) => {
    if (isDateDisabled(day)) return;
    onDateSelect(toISODate(new Date(year, month, day)));
  };

  const cells = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);

  return (
    <div className="csb-calendar">
      <div className="csb-calendar-header">
        <button
          type="button"
          onClick={goToPrevMonth}
          aria-label="Previous month"
        >
          <i className="bi bi-chevron-left" />
        </button>
        <span>
          {currentMonth.toLocaleString("default", { month: "long" })} {year}
        </span>
        <button type="button" onClick={goToNextMonth} aria-label="Next month">
          <i className="bi bi-chevron-right" />
        </button>
      </div>

      <div className="csb-calendar-weekdays">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
          <div key={day} className="csb-calendar-weekday">
            {day}
          </div>
        ))}
      </div>

      <div className="csb-calendar-grid">
        {cells.map((day, index) =>
          day ? (
            <button
              type="button"
              key={index}
              disabled={isDateDisabled(day)}
              onClick={() => handleDateClick(day)}
              className={`csb-calendar-day ${
                selectedDate === toISODate(new Date(year, month, day))
                  ? "csb-selected"
                  : ""
              } ${isDateDisabled(day) ? "csb-disabled" : ""}`}
            >
              {day}
            </button>
          ) : (
            <div key={index} className="csb-calendar-empty" />
          ),
        )}
      </div>
    </div>
  );
}

export default function CabSearchBar({
  initialSearch = defaultCabSearch,
  onSearch,
}) {
  const navigate = useNavigate();

  const [activeNav] = useState("cabs");
  const [tripType, setTripType] = useState(
    initialSearch?.tripType || "one-way",
  );
  const [pickup, setPickup] = useState(initialSearch?.pickup || "");
  const [drop, setDrop] = useState(initialSearch?.drop || "");
  const [pickupDate, setPickupDate] = useState(
    initialSearch?.pickupDate || defaultCabSearch.pickupDate,
  );
  const [pickupTime, setPickupTime] = useState(
    initialSearch?.pickupTime || defaultCabSearch.pickupTime,
  );
  const [returnDate, setReturnDate] = useState(initialSearch?.returnDate || "");
  const [rentalPackage, setRentalPackage] = useState(
    initialSearch?.rentalPackage || cabRentalPackages[0].key,
  );

  const [pickupQuery, setPickupQuery] = useState("");
  const [dropQuery, setDropQuery] = useState("");
  const [showPickupDropdown, setShowPickupDropdown] = useState(false);
  const [showDropDropdown, setShowDropDropdown] = useState(false);
  const [showPickupCalendar, setShowPickupCalendar] = useState(false);
  const [showReturnCalendar, setShowReturnCalendar] = useState(false);
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);

  const [error, setError] = useState("");

  const pickupRef = useRef(null);
  const dropRef = useRef(null);
  const pickupDateRef = useRef(null);
  const returnDateRef = useRef(null);
  const timeRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (pickupRef.current && !pickupRef.current.contains(event.target))
        setShowPickupDropdown(false);
      if (dropRef.current && !dropRef.current.contains(event.target))
        setShowDropDropdown(false);
      if (
        pickupDateRef.current &&
        !pickupDateRef.current.contains(event.target)
      )
        setShowPickupCalendar(false);
      if (
        returnDateRef.current &&
        !returnDateRef.current.contains(event.target)
      )
        setShowReturnCalendar(false);
      if (timeRef.current && !timeRef.current.contains(event.target))
        setShowTimeDropdown(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const isRental = tripType === "rental";
  const isRoundTrip = tripType === "round-trip";

  const filteredPickupOptions = useMemo(
    () =>
      cabLocations.filter((location) =>
        location.toLowerCase().includes(pickupQuery.toLowerCase()),
      ),
    [pickupQuery],
  );

  const filteredDropOptions = useMemo(
    () =>
      cabLocations.filter((location) =>
        location.toLowerCase().includes(dropQuery.toLowerCase()),
      ),
    [dropQuery],
  );

  const handleSwap = () => {
    setPickup(drop);
    setDrop(pickup);
  };

  const handlePickupDateSelect = (value) => {
    setPickupDate(value);
    setShowPickupCalendar(false);
    if (isRoundTrip && returnDate && new Date(value) > new Date(returnDate)) {
      setReturnDate(value);
    }
  };

  const handleTripTypeChange = (key) => {
    setTripType(key);
    setError("");
    if (key === "round-trip" && !returnDate) {
      setReturnDate(pickupDate);
    }
  };

  const validate = () => {
    if (!pickup.trim()) return "Please enter a pickup location.";
    if (!isRental && !drop.trim()) return "Please enter a drop location.";
    if (!isRental && pickup.trim().toLowerCase() === drop.trim().toLowerCase())
      return "Pickup and drop locations cannot be the same.";
    if (!pickupDate) return "Please select a pickup date.";
    if (!pickupTime) return "Please select a pickup time.";
    if (isRoundTrip && !returnDate) return "Please select a return date.";
    if (isRoundTrip && new Date(returnDate) < new Date(pickupDate))
      return "Return date cannot be before the pickup date.";
    return "";
  };

  const handleSearch = () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const searchData = {
      pickup: pickup.trim(),
      drop: isRental ? "" : drop.trim(),
      tripType,
      pickupDate,
      pickupTime,
      returnDate: isRoundTrip ? returnDate : "",
      rentalPackage: isRental ? rentalPackage : null,
    };

    onSearch?.(searchData);
    navigate("/cab-results", { state: searchData });
  };

  return (
    <div className="csb-card">
      {/* SERVICE NAVBAR */}
      <nav className="csb-nav-row" aria-label="Booking services">
        {NAV_TABS.map((tab) => (
          <button
            type="button"
            key={tab.id}
            className={`csb-nav-tab ${activeNav === tab.id ? "csb-nav-active" : ""}`}
            aria-current={activeNav === tab.id ? "page" : undefined}
            onClick={() => navigate(TAB_ROUTES[tab.id])}
          >
            <i
              className={`bi ${TAB_ICONS[tab.id]} csb-nav-icon`}
              aria-hidden="true"
            />
            {tab.label}
          </button>
        ))}
      </nav>

      {/* TRIP TYPE */}
      <div
        className="csb-trip-row"
        role="radiogroup"
        aria-label="Cab trip type"
      >
        {cabTripTypes.map((trip) => (
          <label
            key={trip.key}
            className={`common-radio-label ${tripType === trip.key ? "common-radio-active" : ""}`}
          >
            <input
              type="radio"
              name="cabTripType"
              className="csb-radio-hidden"
              checked={tripType === trip.key}
              onChange={() => handleTripTypeChange(trip.key)}
            />
            <span className="csb-trip-dot" />
            {trip.label}
          </label>
        ))}
      </div>

      {/* FIELDS */}
      <div className="common-fields-outer">
        {/* PICKUP */}
        <div ref={pickupRef} className="common-field-cell">
          <div
            className="common-field-inner"
            onClick={() => {
              setShowPickupDropdown(true);
              setPickupQuery("");
            }}
          >
            <div className="csb-field-label">Pickup location</div>
            <div className="csb-big-value">{pickup || "Enter pickup"}</div>
            <div className="csb-sub-value">
              <i className="bi bi-geo-alt" aria-hidden="true" /> Address,
              landmark or airport
            </div>
          </div>
          {showPickupDropdown && (
            <div className="csb-dropdown">
              <input
                autoFocus
                className="csb-dropdown-input"
                placeholder="Search pickup location..."
                value={pickupQuery}
                onChange={(event) => setPickupQuery(event.target.value)}
              />
              {filteredPickupOptions.length === 0 && (
                <div className="csb-dropdown-empty">No matching locations</div>
              )}
              {filteredPickupOptions.map((location) => (
                <div
                  key={location}
                  className="csb-dropdown-item"
                  onClick={() => {
                    setPickup(location);
                    setShowPickupDropdown(false);
                    setError("");
                  }}
                >
                  <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                  {location}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SWAP */}
        <button
          type="button"
          className="csb-swap"
          aria-label="Swap pickup and drop locations"
          onClick={handleSwap}
          disabled={isRental}
        >
          <i className="bi bi-arrow-left-right" aria-hidden="true" />
        </button>

        {/* DROP or RENTAL PACKAGE */}
        {isRental ? (
          <div className="common-field-cell">
            <div className="common-field-inner">
              <div className="csb-field-label">Rental package</div>
              <select
                className="csb-native-select"
                value={rentalPackage}
                onChange={(event) => setRentalPackage(event.target.value)}
              >
                {cabRentalPackages.map((pkg) => (
                  <option key={pkg.key} value={pkg.key}>
                    {pkg.label}
                  </option>
                ))}
              </select>
              <div className="csb-sub-value">
                Local rental, billed at package rate
              </div>
            </div>
          </div>
        ) : (
          <div ref={dropRef} className="common-field-cell">
            <div
              className="common-field-inner"
              onClick={() => {
                setShowDropDropdown(true);
                setDropQuery("");
              }}
            >
              <div className="csb-field-label">Drop location</div>
              <div className="csb-big-value">{drop || "Enter drop"}</div>
              <div className="csb-sub-value">
                <i className="bi bi-geo-alt" aria-hidden="true" /> Address,
                landmark or airport
              </div>
            </div>
            {showDropDropdown && (
              <div className="csb-dropdown">
                <input
                  autoFocus
                  className="csb-dropdown-input"
                  placeholder="Search drop location..."
                  value={dropQuery}
                  onChange={(event) => setDropQuery(event.target.value)}
                />
                {filteredDropOptions.length === 0 && (
                  <div className="csb-dropdown-empty">
                    No matching locations
                  </div>
                )}
                {filteredDropOptions.map((location) => (
                  <div
                    key={location}
                    className="csb-dropdown-item"
                    onClick={() => {
                      setDrop(location);
                      setShowDropDropdown(false);
                      setError("");
                    }}
                  >
                    <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                    {location}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PICKUP DATE */}
        <div ref={pickupDateRef} className="common-field-cell csb-date-cell">
          <div
            className="common-field-inner csb-date-label"
            onClick={() => setShowPickupCalendar((visible) => !visible)}
          >
            <div className="csb-field-label">Pickup date</div>
            <div className="csb-big-value">
              {pickupDate ? formatDisplayDate(pickupDate) : "Select date"}
            </div>
            <div className="csb-sub-value">
              <i className="bi bi-calendar3" aria-hidden="true" /> Tap to change
            </div>
          </div>
          {showPickupCalendar && (
            <div className="csb-dropdown csb-calendar-dropdown">
              <Calendar
                selectedDate={pickupDate}
                onDateSelect={handlePickupDateSelect}
                minDate={toISODate(new Date())}
              />
            </div>
          )}
        </div>

        {/* PICKUP TIME */}
        <div ref={timeRef} className="common-field-cell csb-time-cell">
          <div
            className="common-field-inner csb-date-label"
            onClick={() => setShowTimeDropdown((visible) => !visible)}
          >
            <div className="csb-field-label">Pickup time</div>
            <div className="csb-big-value">{formatDisplayTime(pickupTime)}</div>
            <div className="csb-sub-value">
              <i className="bi bi-clock" aria-hidden="true" /> 30 min slots
            </div>
          </div>
          {showTimeDropdown && (
            <div className="csb-dropdown csb-time-dropdown">
              {TIME_SLOTS.map((slot) => (
                <div
                  key={slot}
                  className={`csb-dropdown-item ${pickupTime === slot ? "csb-time-active" : ""}`}
                  onClick={() => {
                    setPickupTime(slot);
                    setShowTimeDropdown(false);
                  }}
                >
                  {formatDisplayTime(slot)}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RETURN DATE (round-trip only) */}
        {isRoundTrip && (
          <div ref={returnDateRef} className="common-field-cell csb-date-cell">
            <div
              className="common-field-inner csb-date-label"
              onClick={() => setShowReturnCalendar((visible) => !visible)}
            >
              <div className="csb-field-label">Return date</div>
              <div className="csb-big-value">
                {returnDate ? formatDisplayDate(returnDate) : "Select date"}
              </div>
              <div className="csb-sub-value">
                <i className="bi bi-calendar3" aria-hidden="true" /> Tap to
                change
              </div>
            </div>
            {showReturnCalendar && (
              <div className="csb-dropdown csb-calendar-dropdown">
                <Calendar
                  selectedDate={returnDate}
                  onDateSelect={(value) => {
                    setReturnDate(value);
                    setShowReturnCalendar(false);
                  }}
                  minDate={pickupDate || toISODate(new Date())}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {error && (
        <p className="csb-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" /> {error}
        </p>
      )}

      {/* POPULAR ROUTES + SEARCH */}
      <div className="csb-popular-row">
        <div className="popular-location">
          <span className="common-section-label">Popular</span>
          {cabPopularRoutes.map((route) => (
            <button
              type="button"
              key={`${route.pickup}-${route.drop}`}
              className="common-fare-btn"
              onClick={() => {
                setPickup(route.pickup);
                setDrop(route.drop);
                setError("");
              }}
            >
              {route.pickup.split(" ")[0]} → {route.drop.split(" ")[0]}
            </button>
          ))}
        </div>

        <div className="csb-searching-btn">
          <button
            type="button"
            className="csb-search-btn"
            onClick={handleSearch}
          >
            <i className="bi bi-search csb-search-icon" aria-hidden="true" />
            Search Cabs
          </button>
        </div>
      </div>
    </div>
  );
}
