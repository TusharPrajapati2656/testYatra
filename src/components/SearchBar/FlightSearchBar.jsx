import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./FlightSearchBar.css";

const CITIES = [
  {
    city: "New Delhi",
    code: "DEL",
    country: "India",
    airport: "Indira Gandhi International Airport",
  },
  {
    city: "Mumbai",
    code: "BOM",
    country: "India",
    airport: "Chhatrapati Shivaji Maharaj International Airport",
  },
  {
    city: "Bangalore",
    code: "BLR",
    country: "India",
    airport: "Kempegowda International Airport",
  },
  {
    city: "Hyderabad",
    code: "HYD",
    country: "India",
    airport: "Rajiv Gandhi International Airport",
  },
  {
    city: "Chennai",
    code: "MAA",
    country: "India",
    airport: "Chennai International Airport",
  },
  {
    city: "Kolkata",
    code: "CCU",
    country: "India",
    airport: "Netaji Subhas Chandra Bose International Airport",
  },
  { city: "Pune", code: "PNQ", country: "India", airport: "Pune Airport" },
  {
    city: "Ahmedabad",
    code: "AMD",
    country: "India",
    airport: "Sardar Vallabhbhai Patel International Airport",
  },
  {
    city: "Jaipur",
    code: "JAI",
    country: "India",
    airport: "Jaipur International Airport",
  },
  {
    city: "Goa",
    code: "GOI",
    country: "India",
    airport: "Goa International Airport",
  },
  {
    city: "Dubai",
    code: "DXB",
    country: "UAE",
    airport: "Dubai International Airport",
  },
  {
    city: "Singapore",
    code: "SIN",
    country: "Singapore",
    airport: "Singapore Changi Airport",
  },
  { city: "London", code: "LHR", country: "UK", airport: "Heathrow Airport" },
  {
    city: "New York",
    code: "JFK",
    country: "USA",
    airport: "John F. Kennedy International Airport",
  },
  {
    city: "Bangkok",
    code: "BKK",
    country: "Thailand",
    airport: "Suvarnabhumi Airport",
  },
];

const POPULAR_ROUTES = [
  { from: "DEL", to: "BOM" },
  { from: "BLR", to: "DXB" },
  { from: "BOM", to: "SIN" },
  { from: "DEL", to: "GOI" },
];

const FARE_TYPES = ["Regular", "Student", "Senior Citizen", "Corporate"];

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

const formatISODate = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const addDays = (dateValue, days) => {
  const d = new Date(`${dateValue}T00:00:00`);
  d.setDate(d.getDate() + days);
  return formatISODate(d);
};

const getToday = () => formatISODate(new Date());

const getMonthDays = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dates = [];
  for (let i = 0; i < firstDay; i++) dates.push(null);
  for (let day = 1; day <= daysInMonth; day++) dates.push(day);
  return dates;
};

// Calendar Component
function Calendar({ selectedDate, onDateSelect, minDate }) {
  const [currentMonth, setCurrentMonth] = useState(
    new Date(selectedDate || Date.now()),
  );

  useEffect(() => {
    if (selectedDate) {
      setCurrentMonth(new Date(selectedDate));
    }
  }, [selectedDate]);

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

  const isDateDisabled = (dateStr) => {
    if (!minDate) return false;
    return new Date(`${dateStr}T00:00:00`) < new Date(`${minDate}T00:00:00`);
  };

  const handleDateClick = (dateStr) => {
    if (isDateDisabled(dateStr)) return;
    onDateSelect(dateStr);
  };

  const renderMonth = (monthDate) => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const today = getToday();
    return (
      <div className="fsb-calendar-month">
        <div className="fsb-calendar-title">
          {monthDate.toLocaleString("default", { month: "long" })} {year}
        </div>
        <div className="fsb-calendar-weekdays">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
            <div key={d} className="fsb-calendar-weekday">
              {d}
            </div>
          ))}
        </div>
        <div className="fsb-calendar-grid">
          {getMonthDays(monthDate).map((day, i) => {
            if (!day) return <div key={i} className="fsb-calendar-empty" />;
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const disabled = isDateDisabled(dateStr);
            return (
              <button
                key={dateStr}
                className={`fsb-calendar-day ${selectedDate === dateStr ? "fsb-selected" : ""} ${today === dateStr ? "fsb-today" : ""} ${disabled ? "fsb-disabled" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleDateClick(dateStr);
                }}
                disabled={disabled}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="fsb-calendar">
      <div className="fsb-calendar-header">
        <button onClick={prevMonth} aria-label="Previous month">
          <i className="bi bi-chevron-left" />
        </button>
        <span>Select travel date</span>
        <button onClick={nextMonth} aria-label="Next month">
          <i className="bi bi-chevron-right" />
        </button>
      </div>

      <div className="fsb-calendar-months">
        {renderMonth(currentMonth)}
        {renderMonth(
          new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1),
        )}
      </div>

      <div className="fsb-calendar-footer">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDateClick(getToday());
          }}
        >
          Today
        </button>
        <span>
          {selectedDate
            ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-IN", {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "Pick a date"}
        </span>
      </div>
    </div>
  );
}

const findCityByCode = (code, fallback) =>
  CITIES.find((city) => city.code === code) || fallback;

const toBarTripType = (tripType) => {
  if (tripType === "oneway") return "one-way";
  if (tripType === "round") return "round-trip";
  if (
    tripType === "multi" ||
    tripType === "multicity" ||
    tripType === "multi-city"
  )
    return "multi-city";
  return tripType || "round-trip";
};

const toAppTripType = (tripType) => {
  if (tripType === "one-way") return "oneway";
  if (tripType === "round-trip") return "round";
  if (tripType === "multi-city") return "multi";
  return tripType || "oneway";
};

export default function FlightSearchBar({ initialSearch, onSearch }) {
  const navigate = useNavigate();

  const [activeNav, setActiveNav] = useState("flights");
  const [tripType, setTripType] = useState(
    toBarTripType(initialSearch?.tripType),
  );
  const [from, setFrom] = useState(
    findCityByCode(initialSearch?.from, CITIES[0]),
  );
  const [to, setTo] = useState(findCityByCode(initialSearch?.to, CITIES[1]));
  const [departure, setDeparture] = useState(
    initialSearch?.departure || "2026-07-12",
  );
  const [returnDate, setReturnDate] = useState(
    initialSearch?.returnDate || "2026-07-18",
  );
  const [multiSegments, setMultiSegments] = useState(
    initialSearch?.segments || [
      {
        from: initialSearch?.from || "DEL",
        to: initialSearch?.to || "BOM",
        date: initialSearch?.departure || "2026-07-12",
      },
      {
        from: initialSearch?.to || "BOM",
        to: "BLR",
        date: addDays(initialSearch?.departure || "2026-07-12", 2),
      },
    ],
  );
  const [travellers, setTravellers] = useState({
    adults: initialSearch?.adults || 1,
    children: initialSearch?.children || 0,
    infants: initialSearch?.infants || 0,
  });
  const [cabinClass, setCabinClass] = useState(
    initialSearch?.cabin || "Economy",
  );
  const [fareType, setFareType] = useState("Regular");

  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);
  const [showTravellerDropdown, setShowTravellerDropdown] = useState(false);
  const [showDepartureCalendar, setShowDepartureCalendar] = useState(false);
  const [showReturnCalendar, setShowReturnCalendar] = useState(false);

  const [fromQuery, setFromQuery] = useState("");
  const [toQuery, setToQuery] = useState("");

  const fromRef = useRef(null);
  const toRef = useRef(null);
  const travellerRef = useRef(null);
  const departureRef = useRef(null);
  const returnRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (fromRef.current && !fromRef.current.contains(e.target))
        setShowFromDropdown(false);
      if (toRef.current && !toRef.current.contains(e.target))
        setShowToDropdown(false);
      if (travellerRef.current && !travellerRef.current.contains(e.target))
        setShowTravellerDropdown(false);
      if (departureRef.current && !departureRef.current.contains(e.target))
        setShowDepartureCalendar(false);
      if (returnRef.current && !returnRef.current.contains(e.target))
        setShowReturnCalendar(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (!initialSearch) return;
    setTripType(toBarTripType(initialSearch.tripType));
    setFrom(findCityByCode(initialSearch.from, CITIES[0]));
    setTo(findCityByCode(initialSearch.to, CITIES[1]));
    setDeparture(initialSearch.departure || "2026-07-12");
    setReturnDate(initialSearch.returnDate || "2026-07-18");
    setMultiSegments(
      initialSearch.segments || [
        {
          from: initialSearch.from || "DEL",
          to: initialSearch.to || "BOM",
          date: initialSearch.departure || "2026-07-12",
        },
        {
          from: initialSearch.to || "BOM",
          to: "BLR",
          date: addDays(initialSearch.departure || "2026-07-12", 2),
        },
      ],
    );
    setTravellers({
      adults: initialSearch.adults || 1,
      children: initialSearch.children || 0,
      infants: initialSearch.infants || 0,
    });
    setCabinClass(initialSearch.cabin || "Economy");
  }, [initialSearch]);

  const filteredFrom = CITIES.filter(
    (c) =>
      c.city.toLowerCase().includes(fromQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(fromQuery.toLowerCase()),
  );

  const filteredTo = CITIES.filter(
    (c) =>
      c.city.toLowerCase().includes(toQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(toQuery.toLowerCase()),
  );

  const totalTravellers =
    travellers.adults + travellers.children + travellers.infants;

  const swapCities = () => {
    setFrom(to);
    setTo(from);
  };

  const handleTripType = (type) => {
    setTripType(type);
    if (type === "one-way") setReturnDate("");
    else if (!returnDate) setReturnDate(addDays(departure, 2));
    if (type === "multi-city" && multiSegments.length < 2) {
      setMultiSegments([
        { from: from.code, to: to.code, date: departure },
        { from: to.code, to: "BLR", date: addDays(departure, 2) },
      ]);
    }
  };

  const updateTraveller = (type, delta) => {
    setTravellers((prev) => {
      const next = { ...prev, [type]: Math.max(0, prev[type] + delta) };
      if (next.adults < 1) next.adults = 1;
      return next;
    });
  };

  const formatDate = (val) => {
    if (!val) return "";
    const d = new Date(val);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    return `${day}-${month}-${d.getFullYear()}`;
  };

  const handleDepartureSelect = (newDate) => {
    setDeparture(newDate);
    setShowDepartureCalendar(false);
    if (
      tripType === "round-trip" &&
      (!returnDate || new Date(newDate) > new Date(returnDate))
    ) {
      setReturnDate(newDate);
    }
  };

  const handleReturnSelect = (newDate) => {
    setReturnDate(newDate);
    setShowReturnCalendar(false);
  };

  const updateSegment = (index, key, value) => {
    setMultiSegments((segments) =>
      segments.map((segment, i) =>
        i === index ? { ...segment, [key]: value } : segment,
      ),
    );
  };

  const addSegment = () => {
    setMultiSegments((segments) => {
      const last = segments[segments.length - 1] || {
        to: to.code,
        date: departure,
      };
      return [
        ...segments,
        {
          from: last.to,
          to: CITIES.find((city) => city.code !== last.to)?.code || "DEL",
          date: addDays(last.date || departure, 1),
        },
      ];
    });
  };

  const removeSegment = (index) => {
    setMultiSegments((segments) => segments.filter((_, i) => i !== index));
  };

  // Search Button Handler
  const handleSearch = () => {
    const searchData = {
      from: from.code,
      to: to.code,
      departure,
      returnDate: tripType === "round-trip" ? returnDate : "",
      tripType: toAppTripType(tripType),
      segments:
        tripType === "multi-city"
          ? multiSegments.map((segment, index) => ({
              ...segment,
              date: segment.date || addDays(departure, index),
            }))
          : undefined,
      adults: travellers.adults,
      children: travellers.children,
      infants: travellers.infants,
      cabin: cabinClass,
      fareType,
    };

    onSearch?.(searchData);
    navigate("/flights", { state: searchData });
  };

  const handlePopularRoute = (route) => {
    const fromCity = CITIES.find((city) => city.code === route.from);
    const toCity = CITIES.find((city) => city.code === route.to);

    if (!fromCity || !toCity) return;

    // Update From & To
    setFrom({ ...fromCity });
    setTo({ ...toCity });

    // Close dropdowns if they are open
    setShowFromDropdown(false);
    setShowToDropdown(false);

    // Update multi-city first segment if active
    if (tripType === "multi-city") {
      setMultiSegments((segments) =>
        segments.map((segment, index) =>
          index === 0
            ? {
                ...segment,
                from: fromCity.code,
                to: toCity.code,
              }
            : segment,
        ),
      );
    }
  };

  return (
    <div className="fsb-card">
      {/* TOP NAV */}
      <div className="fsb-nav-row">
        {NAV_TABS.map((tab) => (
          <button
            key={tab.id}
            className={`fsb-nav-tab ${activeNav === tab.id ? "fsb-nav-active" : ""}`}
            onClick={() => {
              setActiveNav(tab.id);
              if (tab.id === "hotels") navigate("/hotels");
              if (tab.id === "packages") navigate("/packages");
              if (tab.id === "visa") navigate("/visa");
              if (tab.id === "cabs") navigate("/cabs");
            }}
          >
            <i
              className={`bi ${TAB_ICONS[tab.id]} fsb-nav-icon`}
              aria-hidden="true"
            />
            {tab.label}
          </button>
        ))}
      </div>

      {/* TRIP TYPE */}
      <div className="fsb-trip-row">
        {[
          { id: "one-way", label: "One Way" },
          { id: "round-trip", label: "Round Trip" },
          { id: "multi-city", label: "Multi City" },
        ].map((opt) => (
          <label
            key={opt.id}
            className={`common-radio-label ${tripType === opt.id ? "common-radio-active" : ""}`}
          >
            <span
              className={`fsb-radio-circle ${tripType === opt.id ? "fsb-radio-circle-active" : ""}`}
            >
              {tripType === opt.id && <span className="fsb-radio-dot" />}
            </span>
            {opt.label}
            <input
              type="radio"
              name="tripType"
              value={opt.id}
              checked={tripType === opt.id}
              onChange={() => handleTripType(opt.id)}
              className="fsb-radio-hidden"
            />
          </label>
        ))}
      </div>

      {/* FIELDS */}
      <div className="common-fields-outer">
        {/* FROM */}
        <div ref={fromRef} className="common-field-cell">
          <div
            className="common-field-inner"
            onClick={() => {
              setShowFromDropdown(true);
              setFromQuery("");
            }}
          >
            <div className="fsb-field-label">From</div>
            <div className="fsb-big-city">{from.city}</div>
            <div className="fsb-sub-city">
              {from.code}, {from.country}
            </div>
          </div>
          {showFromDropdown && (
            <div className="fsb-dropdown">
              <input
                autoFocus
                className="fsb-dropdown-input"
                placeholder="Search city or airport..."
                value={fromQuery}
                
                onChange={(e) => setFromQuery(e.target.value)}
              />
              {filteredFrom.map((c) => (
                <div
                  key={c.code}
                  className="fsb-dropdown-item"
                  onClick={() => {
                    setFrom(c);
                    setShowFromDropdown(false);
                  }}
                >
                  <div className="fsb-drop-row">
                    <div>
                      <div className="fsb-drop-city">{c.city}</div>
                      <div className="fsb-drop-airport">{c.airport}</div>
                    </div>
                    <span className="fsb-drop-code">{c.code}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          className="fsb-swap-btn"
          onClick={swapCities}
          aria-label="Swap cities"
        >
          <i className="bi bi-arrow-left-right" />
        </button>

        {/* TO */}
        <div ref={toRef} className="common-field-cell">
          <div
            className="common-field-inner"
            onClick={() => {
              setShowToDropdown(true);
              setToQuery("");
            }}
          >
            <div className="fsb-field-label">To</div>
            <div className="fsb-big-city">{to.city}</div>
            <div className="fsb-sub-city">
              {to.code}, {to.country}
            </div>
          </div>
          {showToDropdown && (
            <div className="fsb-dropdown">
              <input
                autoFocus
                className="fsb-dropdown-input"
                placeholder="Search city or airport..."
                value={toQuery}
                onChange={(e) => setToQuery(e.target.value)}
              />
              {filteredTo.map((c) => (
                <div
                  key={c.code}
                  className="fsb-dropdown-item"
                  onClick={() => {
                    setTo(c);
                    setShowToDropdown(false);
                  }}
                >
                  <div className="fsb-drop-row">
                    <div>
                      <div className="fsb-drop-city">{c.city}</div>
                      <div className="fsb-drop-airport">{c.airport}</div>
                    </div>
                    <span className="fsb-drop-code">{c.code}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* DEPARTURE */}
        <div ref={departureRef} className="common-field-cell fsb-date-cell">
          <div
            className="common-field-inner fsb-date-label"
            onClick={() => setShowDepartureCalendar((v) => !v)}
          >
            <div className="fsb-field-label">Departure</div>
            <div className="fsb-big-city">
              {departure ? formatDate(departure) : "Select Date"}
            </div>
            <div className="fsb-sub-city">Flexible fares enabled</div>
          </div>
          {showDepartureCalendar && (
            <div className="fsb-dropdown fsb-calendar-dropdown">
              <Calendar
                selectedDate={departure}
                onDateSelect={handleDepartureSelect}
                minDate={new Date().toISOString().split("T")[0]}
              />
            </div>
          )}
        </div>

        {/* RETURN */}
        <div
          ref={returnRef}
          className={`common-field-cell fsb-date-cell ${tripType === "one-way" ? "fsb-return-disabled" : ""}`}
          onClick={() => {
            if (tripType === "one-way") handleTripType("round-trip");
            else setShowReturnCalendar((v) => !v);
          }}
        >
          <div className="common-field-inner fsb-date-label">
            <div className="fsb-field-label">Return</div>
            {tripType === "round-trip" ? (
              <>
                <div className="fsb-big-city">
                  {returnDate ? formatDate(returnDate) : "Select Date"}
                </div>
                <div className="fsb-sub-city">Best return matrix</div>
              </>
            ) : (
              <>
                <div className="fsb-add-date">+ Add Date</div>
                <div className="fsb-sub-city">Click to add return</div>
              </>
            )}
          </div>
          {showReturnCalendar && tripType === "round-trip" && (
            <div className="fsb-dropdown fsb-calendar-dropdown">
              <Calendar
                selectedDate={returnDate}
                onDateSelect={handleReturnSelect}
                minDate={departure}
              />
            </div>
          )}
        </div>

        {/* TRAVELLERS */}
        <div ref={travellerRef} className="common-field-cell">
          <div
            className="common-field-inner"
            onClick={() => setShowTravellerDropdown((v) => !v)}
          >
            <div className="fsb-field-label">Travellers</div>
            <div className="fsb-traveller-count">
              <span className="fsb-big-city">{totalTravellers}</span>
              <span className="fsb-person-label">
                {totalTravellers === 1 ? "Person" : "Persons"}
              </span>
            </div>
            <div className="fsb-sub-city">{cabinClass}</div>
          </div>

          {showTravellerDropdown && (
            <div className="fsb-dropdown fsb-traveller-dropdown">
              <div className="fsb-traveller-section">
                {[
                  { key: "adults", label: "Adults", sub: "12+ yrs" },
                  { key: "children", label: "Children", sub: "2-12 yrs" },
                  { key: "infants", label: "Infants", sub: "Below 2 yrs" },
                ].map(({ key, label, sub }) => (
                  <div key={key} className="fsb-traveller-row">
                    <div>
                      <div className="fsb-tr-label">{label}</div>
                      <div className="fsb-tr-sub">{sub}</div>
                    </div>
                    <div className="fsb-counter">
                      <button
                        className="fsb-counter-btn"
                        onClick={() => updateTraveller(key, -1)}
                        aria-label={`Decrease ${label}`}
                      >
                        -
                      </button>
                      <span className="fsb-counter-val">{travellers[key]}</span>
                      <button
                        className="fsb-counter-btn"
                        onClick={() => updateTraveller(key, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="fsb-class-section">
                <div className="fsb-tr-label fsb-class-title">Cabin Class</div>
                <div className="fsb-class-grid">
                  {[
                    "Economy",
                    "Premium Economy",
                    "Business",
                    "First Class",
                  ].map((cls) => (
                    <button
                      key={cls}
                      className={`fsb-class-btn ${cabinClass === cls ? "fsb-class-active" : ""}`}
                      onClick={() => setCabinClass(cls)}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>

              <button
                className="fsb-apply-btn"
                onClick={() => setShowTravellerDropdown(false)}
              >
                Apply
              </button>
            </div>
          )}
        </div>
      </div>

      {tripType === "multi-city" && (
        <div className="fsb-multi-panel">
          <div className="fsb-multi-head">
            <span>Multi city sectors</span>
            <button type="button" onClick={addSegment}>
              <i className="bi bi-plus-lg" /> Add sector
            </button>
          </div>
          {multiSegments.map((segment, index) => (
            <div
              key={`${index}-${segment.from}-${segment.to}`}
              className="fsb-multi-row"
            >
              <span className="fsb-sector-count">Flight {index + 1}</span>
              <select
                value={segment.from}
                onChange={(e) => updateSegment(index, "from", e.target.value)}
              >
                {CITIES.map((city) => (
                  <option key={city.code} value={city.code}>
                    {city.city} ({city.code})
                  </option>
                ))}
              </select>
              <i className="bi bi-arrow-right" />
              <select
                value={segment.to}
                onChange={(e) => updateSegment(index, "to", e.target.value)}
              >
                {CITIES.map((city) => (
                  <option key={city.code} value={city.code}>
                    {city.city} ({city.code})
                  </option>
                ))}
              </select>
              <input
                type="date"
                min={
                  index === 0
                    ? getToday()
                    : multiSegments[index - 1]?.date || getToday()
                }
                value={segment.date}
                onChange={(e) => updateSegment(index, "date", e.target.value)}
              />
              {multiSegments.length > 2 && (
                <button
                  type="button"
                  className="fsb-remove-sector"
                  onClick={() => removeSegment(index)}
                  aria-label={`Remove flight ${index + 1}`}
                >
                  <i className="bi bi-x-lg" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* FARE TYPE */}
      <div className="fsb-bottom-section">
        <div className="fsb-filter-box">
          <div className="fsb-fare-row">
            <span className="common-section-label">Fare Type</span>

            {FARE_TYPES.map((ft) => (
              <button
                key={ft}
                className={`common-fare-btn ${
                  fareType === ft ? "fsb-fare-active" : ""
                }`}
                onClick={() => setFareType(ft)}
              >
                {ft}
              </button>
            ))}
          </div>

          <div className="fsb-popular-row">
            <span className="common-section-label">Popular</span>

            {POPULAR_ROUTES.map((route) => (
              <button
                key={`${route.from}-${route.to}`}
                type="button"
                className="fsb-popular-btn"
                onClick={() => handlePopularRoute(route)}
              >
                {route.from} → {route.to}
              </button>
            ))}
          </div>
        </div>

        <div className="fsb-search-box">
          <button className="fsb-search-btn" onClick={handleSearch}>
            <i className="bi bi-search fsb-search-icon"></i>
            Search Flights
          </button>
        </div>
      </div>
    </div>
  );
}
