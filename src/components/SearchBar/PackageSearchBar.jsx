import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./common.css";
import "./PackageSearchBar.css";

const CITIES = [
  {
    city: "New Delhi",
    code: "DEL",
    country: "India",
    highlight: "Historical monuments & culture",
    packages: 342,
  },
  {
    city: "Mumbai",
    code: "BOM",
    country: "India",
    highlight: "Bollywood & coastal city",
    packages: 298,
  },
  {
    city: "Bangalore",
    code: "BLR",
    country: "India",
    highlight: "Garden city getaway",
    packages: 210,
  },
  {
    city: "Goa",
    code: "GOI",
    country: "India",
    highlight: "Beaches & nightlife",
    packages: 512,
  },
  {
    city: "Jaipur",
    code: "JAI",
    country: "India",
    highlight: "Royal heritage tours",
    packages: 276,
  },
  {
    city: "Kochi",
    code: "COK",
    country: "India",
    highlight: "Backwaters & houseboats",
    packages: 389,
  },
  {
    city: "Manali",
    code: "KUU",
    country: "India",
    highlight: "Mountains & adventure",
    packages: 301,
  },
  {
    city: "Shimla",
    code: "SLV",
    country: "India",
    highlight: "Hill station retreat",
    packages: 245,
  },
  {
    city: "Andaman Islands",
    code: "IXZ",
    country: "India",
    highlight: "Islands & scuba diving",
    packages: 198,
  },
  {
    city: "Udaipur",
    code: "UDR",
    country: "India",
    highlight: "Lakes & palaces",
    packages: 187,
  },
  {
    city: "Dubai",
    code: "DXB",
    country: "UAE",
    highlight: "Luxury shopping & desert safari",
    packages: 456,
  },
  {
    city: "Singapore",
    code: "SIN",
    country: "Singapore",
    highlight: "Family theme parks",
    packages: 389,
  },
  {
    city: "Bangkok",
    code: "BKK",
    country: "Thailand",
    highlight: "Temples & street food",
    packages: 421,
  },
  {
    city: "Bali",
    code: "DPS",
    country: "Indonesia",
    highlight: "Tropical honeymoon spot",
    packages: 367,
  },
  {
    city: "Maldives",
    code: "MLE",
    country: "Maldives",
    highlight: "Overwater villas",
    packages: 289,
  },
  {
    city: "London",
    code: "LHR",
    country: "UK",
    highlight: "Royal history & museums",
    packages: 178,
  },
  {
    city: "Zurich",
    code: "ZRH",
    country: "Switzerland",
    highlight: "Alps & scenic trains",
    packages: 156,
  },
];

const POPULAR_PACKAGES = [
  { city: "Goa", country: "India" },
  { city: "Bali", country: "Indonesia" },
  { city: "Dubai", country: "UAE" },
  { city: "Manali", country: "India" },
];

const BUDGET_RANGES = [
  { label: "₹15,000 - ₹30,000", min: 15000, max: 30000 },
  { label: "₹30,000 - ₹50,000", min: 30000, max: 50000 },
  { label: "₹50,000 - ₹1,00,000", min: 50000, max: 100000 },
  { label: "₹1,00,000+", min: 100000, max: Infinity },
];

const PACKAGE_TYPES = ["Family", "Honeymoon", "Adventure", "Luxury", "Group"];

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

const RECENT_STORAGE_KEY = "psb_recent_searches";

const findCityByCode = (code, fallback) =>
  CITIES.find((c) => c.code === code) || fallback;

const formatISODate = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const formatDisplayDate = (val) => {
  if (!val) return "";
  const d = new Date(`${val}T00:00:00`);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${day}-${month}-${d.getFullYear()}`;
};

const formatShortDate = (val) => {
  if (!val) return "";
  const d = new Date(`${val}T00:00:00`);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${String(d.getDate()).padStart(2, "0")} ${months[d.getMonth()]}'${String(d.getFullYear()).slice(-2)}`;
};

// Calendar Component
function Calendar({ selectedDate, onDateSelect, minDate }) {
  const [currentMonth, setCurrentMonth] = useState(
    new Date(selectedDate || Date.now()),
  );

  useEffect(() => {
    if (selectedDate) setCurrentMonth(new Date(`${selectedDate}T00:00:00`));
  }, [selectedDate]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = (e) => {
    e.stopPropagation();
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const nextMonth = (e) => {
    e.stopPropagation();
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const isDateDisabled = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (!minDate) return false;
    return new Date(`${dateStr}T00:00:00`) < new Date(`${minDate}T00:00:00`);
  };

  const handleDateClick = (day) => {
    if (isDateDisabled(day)) return;
    const newDate = new Date(year, month, day);
    onDateSelect(formatISODate(newDate));
  };

  const dates = [];
  for (let i = 0; i < firstDay; i++) dates.push(null);
  for (let day = 1; day <= daysInMonth; day++) dates.push(day);

  return (
    <div className="psb-calendar">
      <div className="psb-calendar-header">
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

      <div className="psb-calendar-weekdays">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d} className="psb-calendar-weekday">
            {d}
          </div>
        ))}
      </div>

      <div className="psb-calendar-grid">
        {dates.map((day, i) => {
          if (!day) return <div key={i} className="psb-calendar-empty" />;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          return (
            <button
              key={i}
              className={`psb-calendar-day ${selectedDate === dateStr ? "psb-selected" : ""} ${isDateDisabled(day) ? "psb-disabled" : ""}`}
              onClick={() => handleDateClick(day)}
              disabled={isDateDisabled(day)}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function PackageSearchBar({ initialSearch, onSearch }) {
  const navigate = useNavigate();

  const [activeNav, setActiveNav] = useState("packages");
  const [from, setFrom] = useState(
    findCityByCode(initialSearch?.from, CITIES[0]),
  );
  const [to, setTo] = useState(
    findCityByCode(initialSearch?.to, CITIES.find((c) => c.city === "Goa")),
  );
  const [departureDate, setDepartureDate] = useState(
    initialSearch?.departureDate || "2026-07-15",
  );
  const [rooms, setRooms] = useState(initialSearch?.rooms || 1);
  const [adults, setAdults] = useState(initialSearch?.adults || 2);
  const [children, setChildren] = useState(initialSearch?.children || 0);
  const [packageType, setPackageType] = useState(
    initialSearch?.packageType || "Family",
  );
  const [budget, setBudget] = useState(initialSearch?.budget || null);

  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showRoomsGuestsDropdown, setShowRoomsGuestsDropdown] = useState(false);
  const [showBudgetDropdown, setShowBudgetDropdown] = useState(false);

  const [fromQuery, setFromQuery] = useState("");
  const [toQuery, setToQuery] = useState("");

  const [recentSearches, setRecentSearches] = useState([]);

  const fromRef = useRef(null);
  const toRef = useRef(null);
  const calendarRef = useRef(null);
  const roomsGuestsRef = useRef(null);
  const budgetRef = useRef(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem(RECENT_STORAGE_KEY) || "[]",
      );
      setRecentSearches(Array.isArray(stored) ? stored : []);
    } catch {
      setRecentSearches([]);
    }
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (fromRef.current && !fromRef.current.contains(e.target))
        setShowFromDropdown(false);
      if (toRef.current && !toRef.current.contains(e.target))
        setShowToDropdown(false);
      if (calendarRef.current && !calendarRef.current.contains(e.target))
        setShowCalendar(false);
      if (roomsGuestsRef.current && !roomsGuestsRef.current.contains(e.target))
        setShowRoomsGuestsDropdown(false);
      if (budgetRef.current && !budgetRef.current.contains(e.target))
        setShowBudgetDropdown(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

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

  const totalGuests = adults + children;

  const swapCities = () => {
    setFrom(to);
    setTo(from);
  };

  const updateRooms = (delta) =>
    setRooms((prev) => Math.max(1, Math.min(4, prev + delta)));
  const updateAdults = (delta) =>
    setAdults((prev) => Math.max(1, Math.min(8, prev + delta)));
  const updateChildren = (delta) =>
    setChildren((prev) => Math.max(0, Math.min(4, prev + delta)));

  const handleDateSelect = (newDate) => {
    setDepartureDate(newDate);
    setShowCalendar(false);
  };

  const saveRecentSearch = (entry) => {
    setRecentSearches((prev) => {
      const deduped = prev.filter(
        (item) => !(item.fromCode === entry.fromCode && item.toCode === entry.toCode),
      );
      const next = [entry, ...deduped].slice(0, 5);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors (e.g. private browsing)
      }
      return next;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleRecentClick = (entry) => {
    setFrom(findCityByCode(entry.fromCode, from));
    setTo(findCityByCode(entry.toCode, to));
    if (entry.departureDate) setDepartureDate(entry.departureDate);
  };

  const handleSearch = () => {
    const searchData = {
      from: from.code,
      to: to.code,
      departureDate,
      rooms,
      adults,
      children,
      packageType,
      budget,
    };

    saveRecentSearch({
      fromCode: from.code,
      fromCity: from.city,
      toCode: to.code,
      toCity: to.city,
      departureDate,
    });

    onSearch?.(searchData);
    navigate("/package/goa-beach-escape/hotels", { state: searchData });
  };

  return (
    <div className="psb-card">
      {/* TOP NAV */}
      <div className="psb-nav-row">
        {NAV_TABS.map((tab) => (
          <button
            key={tab.id}
            className={`psb-nav-tab ${activeNav === tab.id ? "psb-nav-active" : ""}`}
            onClick={() => {
              setActiveNav(tab.id);
              if (tab.id === "flights") navigate("/");
              if (tab.id === "hotels") navigate("/hotels");
              if (tab.id === "packages") navigate("/packages");
              if (tab.id === "visa") navigate("/visa");
              if (tab.id === "cabs") navigate("/cabs");
            }}
          >
            <i
              className={`bi ${TAB_ICONS[tab.id]} psb-nav-icon`}
              aria-hidden="true"
            />
            {tab.label}
          </button>
        ))}
      </div>

      {/* PACKAGE TYPE */}
      <div className="psb-type-row">
        {PACKAGE_TYPES.map((type) => (
          <label
            key={type}
            className={`common-radio-label ${packageType === type ? "common-radio-active" : ""}`}
          >
            <input
              type="radio"
              name="packageType"
              checked={packageType === type}
              onChange={() => setPackageType(type)}
              className="psb-radio-hidden"
            />
            <span className="psb-type-circle" />
            {type}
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
            <div className="psb-field-label">From</div>
            <div className="psb-big-value">{from.city}</div>
            <div className="psb-sub-value">
              {from.code}, {from.country}
            </div>
          </div>
          {showFromDropdown && (
            <div className="psb-dropdown">
              <input
                autoFocus
                className="psb-dropdown-input"
                placeholder="Search city..."
                value={fromQuery}
                onChange={(e) => setFromQuery(e.target.value)}
              />
              {filteredFrom.map((c) => (
                <div
                  key={c.code}
                  className="psb-dropdown-item"
                  onClick={() => {
                    setFrom(c);
                    setShowFromDropdown(false);
                  }}
                >
                  <div className="psb-drop-row">
                    <div>
                      <div className="psb-drop-city">{c.city}</div>
                      <div className="psb-drop-sub">{c.highlight}</div>
                    </div>
                    <span className="psb-drop-code">{c.code}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          className="psb-swap-btn"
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
            <div className="psb-field-label">To</div>
            <div className="psb-big-value">{to.city}</div>
            <div className="psb-sub-value">
              {to.code}, {to.country}
            </div>
          </div>
          {showToDropdown && (
            <div className="psb-dropdown">
              <input
                autoFocus
                className="psb-dropdown-input"
                placeholder="Search destination..."
                value={toQuery}
                onChange={(e) => setToQuery(e.target.value)}
              />
              {filteredTo.map((c) => (
                <div
                  key={c.code}
                  className="psb-dropdown-item"
                  onClick={() => {
                    setTo(c);
                    setShowToDropdown(false);
                  }}
                >
                  <div className="psb-drop-row">
                    <div>
                      <div className="psb-drop-city">{c.city}</div>
                      <div className="psb-drop-sub">{c.highlight}</div>
                    </div>
                    <span className="psb-drop-code">{c.code}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* DEPARTURE DATE */}
        <div ref={calendarRef} className="common-field-cell psb-date-cell">
          <div
            className="common-field-inner psb-date-label"
            onClick={() => setShowCalendar((v) => !v)}
          >
            <div className="psb-field-label">Departure Date</div>
            <div className="psb-big-value">
              {departureDate ? formatDisplayDate(departureDate) : "Select Date"}
            </div>
            <div className="psb-sub-value">
              {departureDate ? formatShortDate(departureDate) : ""}
            </div>
          </div>
          {showCalendar && (
            <div className="psb-dropdown psb-calendar-dropdown">
              <Calendar
                selectedDate={departureDate}
                onDateSelect={handleDateSelect}
                minDate={formatISODate(new Date())}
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
            <div className="psb-field-label">Rooms & Guests</div>
            <div className="psb-rooms-guests-display">
              <span className="psb-big-value">{rooms}</span>
              <span className="psb-room-label">Room{rooms > 1 ? "s" : ""}</span>
            </div>
            <div className="psb-sub-value">
              {totalGuests} Guest{totalGuests !== 1 ? "s" : ""}
            </div>
          </div>

          {showRoomsGuestsDropdown && (
            <div className="psb-dropdown psb-rooms-dropdown">
              <div className="psb-rooms-section">
                <div className="psb-counter-row">
                  <div>
                    <div className="psb-counter-label">Rooms</div>
                    <div className="psb-counter-sub">Max 4 rooms</div>
                  </div>
                  <div className="psb-counter">
                    <button
                      className="psb-counter-btn"
                      onClick={() => updateRooms(-1)}
                      aria-label="Decrease rooms"
                    >
                      -
                    </button>
                    <span className="psb-counter-val">{rooms}</span>
                    <button
                      className="psb-counter-btn"
                      onClick={() => updateRooms(1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="psb-counter-row">
                  <div>
                    <div className="psb-counter-label">Adults</div>
                    <div className="psb-counter-sub">12+ yrs</div>
                  </div>
                  <div className="psb-counter">
                    <button
                      className="psb-counter-btn"
                      onClick={() => updateAdults(-1)}
                      aria-label="Decrease adults"
                    >
                      -
                    </button>
                    <span className="psb-counter-val">{adults}</span>
                    <button
                      className="psb-counter-btn"
                      onClick={() => updateAdults(1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="psb-counter-row">
                  <div>
                    <div className="psb-counter-label">Children</div>
                    <div className="psb-counter-sub">2-11 yrs</div>
                  </div>
                  <div className="psb-counter">
                    <button
                      className="psb-counter-btn"
                      onClick={() => updateChildren(-1)}
                      aria-label="Decrease children"
                    >
                      -
                    </button>
                    <span className="psb-counter-val">{children}</span>
                    <button
                      className="psb-counter-btn"
                      onClick={() => updateChildren(1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <button
                className="psb-apply-btn"
                onClick={() => setShowRoomsGuestsDropdown(false)}
              >
                Apply
              </button>
            </div>
          )}
        </div>
      </div>

      {/* FILTERS: BUDGET + POPULAR */}
      <div className="psb-bottom-section">
        <div className="psb-filter-box">
          <div className="psb-budget-row">
            <span className="common-section-label">Budget</span>
            <div ref={budgetRef} className="psb-budget-field">
              <button
                type="button"
                className="psb-budget-btn"
                onClick={() => setShowBudgetDropdown((v) => !v)}
              >
                {budget ? budget.label : "Any Budget"}
                <i className="bi bi-chevron-down" />
              </button>
              {showBudgetDropdown && (
                <div className="psb-dropdown psb-budget-dropdown">
                  <div className="psb-price-options">
                    <button
                      className={`psb-price-option ${!budget ? "psb-price-active" : ""}`}
                      onClick={() => {
                        setBudget(null);
                        setShowBudgetDropdown(false);
                      }}
                    >
                      Any Budget
                    </button>
                    {BUDGET_RANGES.map((range, idx) => (
                      <button
                        key={idx}
                        className={`psb-price-option ${budget === range ? "psb-price-active" : ""}`}
                        onClick={() => {
                          setBudget(range);
                          setShowBudgetDropdown(false);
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

          <div className="psb-popular-row">
            <span className="common-section-label">Popular</span>
            {POPULAR_PACKAGES.map((dest, i) => (
              <button
                key={i}
                type="button"
                className="common-fare-btn"
                onClick={() => {
                  const found = CITIES.find((c) => c.city === dest.city);
                  if (found) setTo(found);
                }}
              >
                {dest.city}
              </button>
            ))}
          </div>
        </div>

        <div className="psb-search-box">
          <button className="psb-search-btn" onClick={handleSearch}>
            <i className="bi bi-search psb-search-icon" aria-hidden="true" />
            Search Packages
          </button>
        </div>
      </div>

      {/* RECENT SEARCHES */}
      {recentSearches.length > 0 && (
        <div className="psb-recent-row">
          <span className="common-section-label">Recent</span>
          <div className="psb-recent-chips">
            {recentSearches.map((entry, idx) => (
              <button
                key={`${entry.fromCode}-${entry.toCode}-${idx}`}
                type="button"
                className="psb-recent-chip"
                onClick={() => handleRecentClick(entry)}
              >
                <i className="bi bi-clock-history" aria-hidden="true" />
                {entry.fromCity} → {entry.toCity}
                {entry.departureDate && (
                  <span className="psb-recent-date">
                    {formatShortDate(entry.departureDate)}
                  </span>
                )}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="psb-recent-clear"
            onClick={clearRecentSearches}
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
