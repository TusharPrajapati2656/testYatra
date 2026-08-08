import { useState, useEffect, useRef, useMemo } from "react";
import {
  MdLocationOn,
  MdSwapHoriz,
  MdCalendarToday,
  MdAccessTime,
  MdSearch,
} from "react-icons/md";
import {
  searchLiveCities,
  fetchCabCitiesFromApi,
  getLiveCurrentLocation,
  STATIC_CITIES as POPULAR_CAB_CITIES,
} from "../../../../services/cityService";
import { getCurrentTimeSlot } from "../../shared/cabData";
import "./ModifySearchBar.css";

function CalendarPicker({ selectedDate, onChange, onClose }) {
  const initialDate = selectedDate ? new Date(selectedDate) : new Date();
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth());

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const startDayIndex = new Date(currentYear, currentMonth, 1).getDay();

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleDaySelect = (day, e) => {
    e.stopPropagation();
    const formattedMonth = String(currentMonth + 1).padStart(2, "0");
    const formattedDay = String(day).padStart(2, "0");
    const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;
    onChange(dateStr);
    onClose();
  };

  const daysArray = [];
  for (let i = 0; i < startDayIndex; i++) {
    daysArray.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    daysArray.push(i);
  }

  const selectedDay = selectedDate ? new Date(selectedDate).getDate() : null;
  const isSameMonth = selectedDate
    ? new Date(selectedDate).getMonth() === currentMonth && new Date(selectedDate).getFullYear() === currentYear
    : false;

  return (
    <div className="custom-calendar-dropdown" onClick={(e) => e.stopPropagation()}>
      <div className="custom-calendar-header">
        <button type="button" className="cal-nav-btn" onClick={handlePrevMonth}>&lt;</button>
        <span className="cal-month-title">{monthNames[currentMonth]} {currentYear}</span>
        <button type="button" className="cal-nav-btn" onClick={handleNextMonth}>&gt;</button>
      </div>

      <div className="custom-calendar-weekdays">
        <span>Su</span>
        <span>Mo</span>
        <span>Tu</span>
        <span>We</span>
        <span>Th</span>
        <span>Fr</span>
        <span>Sa</span>
      </div>

      <div className="custom-calendar-grid">
        {daysArray.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} className="cal-day empty"></div>;
          }
          const isActive = isSameMonth && selectedDay === day;
          return (
            <button
              key={day}
              type="button"
              className={`cal-day-btn ${isActive ? "active" : ""}`}
              onClick={(e) => handleDaySelect(day, e)}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ModifySearchBar({ initialValues, onSearch }) {
  const [form, setForm] = useState({
    from: "",
    to: "",
    journeyDate: "",
    pickupTime: getCurrentTimeSlot(),
    tripType: "one-way",
    returnDate: "",
    rentalPackage: "4hr-40km",
    hasStop: false,
    dropDate: "",
    dropTime: "18:00",
  });

  const [stops, setStops] = useState([""]);
  const [showStopModal, setShowStopModal] = useState(false);
  const [activeCalendarField, setActiveCalendarField] = useState(null);

  const [airportTransferType, setAirportTransferType] = useState("pickup");
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);

  const [fromApiCities, setFromApiCities] = useState([]);
  const [toApiCities, setToApiCities] = useState([]);
  const [isDetectingGps, setIsDetectingGps] = useState(false);

  const handleUseCurrentLocation = async (targetField = "from") => {
    setIsDetectingGps(true);
    try {
      const loc = await getLiveCurrentLocation();
      setForm((prev) => ({
        ...prev,
        [targetField]: loc.city || loc.label,
      }));
      if (targetField === "from") setShowFromDropdown(false);
      else setShowToDropdown(false);
    } catch {
      // silent catch
    } finally {
      setIsDetectingGps(false);
    }
  };

  const fromRef = useRef(null);
  const toRef = useRef(null);

  useEffect(() => {
    if (initialValues) {
      setForm((prev) => ({
        ...prev,
        ...initialValues,
        from: initialValues.from || initialValues.pickup || prev.from || "",
        to: initialValues.to || initialValues.drop || prev.to || "",
        journeyDate: initialValues.journeyDate || initialValues.pickupDate || prev.journeyDate || new Date().toISOString().slice(0, 10),
        pickupTime: initialValues.pickupTime || initialValues.time || prev.pickupTime || getCurrentTimeSlot(),
        tripType: initialValues.tripType || prev.tripType || "one-way",
        returnDate: initialValues.returnDate || prev.returnDate || "",
        rentalPackage: initialValues.rentalPackage || prev.rentalPackage || "4hr-40km",
        hasStop: initialValues.hasStop || prev.hasStop || false,
        dropDate: initialValues.dropDate || prev.dropDate || "",
        dropTime: initialValues.dropTime || prev.dropTime || "18:00",
      }));
      if (initialValues.stops) {
        setStops(initialValues.stops);
      }
    }
  }, [initialValues]);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (fromRef.current && !fromRef.current.contains(e.target)) {
        setShowFromDropdown(false);
      }
      if (toRef.current && !toRef.current.contains(e.target)) {
        setShowToDropdown(false);
      }
      if (!e.target.closest(".modify-search__input--picker") && !e.target.closest(".custom-calendar-dropdown")) {
        setActiveCalendarField(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch Live API cities for 'From'
  useEffect(() => {
    let active = true;
    const q = (form.from || "").trim();
    if (q.length < 2) {
      setFromApiCities([]);
      return;
    }
    const timer = setTimeout(() => {
      searchLiveCities(q).then((results) => {
        if (active) {
          setFromApiCities(results);
        }
      });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [form.from]);

  // Fetch Live API cities for 'To'
  useEffect(() => {
    let active = true;
    const q = (form.to || "").trim();
    if (q.length < 2) {
      setToApiCities([]);
      return;
    }
    const timer = setTimeout(() => {
      searchLiveCities(q).then((results) => {
        if (active) {
          setToApiCities(results);
        }
      });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [form.to]);

  const filteredFromCities = useMemo(() => {
    const list = fromApiCities.length ? fromApiCities : POPULAR_CAB_CITIES;
    const isAirportOnly = form.tripType === "airport" && airportTransferType === "pickup";
    const baseList = isAirportOnly ? list.filter((c) => c.type === "Airport") : list;
    const activeList = baseList.length ? baseList : list;
    if (!form.from.trim()) return activeList.slice(0, 7);
    const q = form.from.toLowerCase();
    return activeList.filter(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.label.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [form.from, fromApiCities, form.tripType, airportTransferType]);

  const filteredToCities = useMemo(() => {
    const list = toApiCities.length ? toApiCities : POPULAR_CAB_CITIES;
    const isAirportOnly = form.tripType === "airport" && airportTransferType === "drop";
    const baseList = isAirportOnly ? list.filter((c) => c.type === "Airport") : list;
    const activeList = baseList.length ? baseList : list;
    if (!form.to.trim()) return activeList.slice(0, 7);
    const q = form.to.toLowerCase();
    return activeList.filter(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.label.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [form.to, toApiCities, form.tripType, airportTransferType]);

  const updateField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSwap = () => {
    setForm((prev) => ({
      ...prev,
      from: prev.to,
      to: prev.from,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setShowFromDropdown(false);
    setShowToDropdown(false);
    onSearch?.({
      ...form,
      stops: stops.filter(s => s.trim() !== ""),
    });
  };

  const handleInputContainerClick = (inputId) => {
    const el = document.getElementById(inputId);
    if (el) {
      if (typeof el.showPicker === "function") {
        try {
          el.showPicker();
        } catch {
          el.focus();
        }
      } else {
        el.focus();
      }
    }
  };

  const tabs = [
    { key: "one-way", label: "Outstation One-Way" },
    { key: "round-trip", label: "Outstation Round-Trip" },
    { key: "airport", label: "Airport Transfers" },
    { key: "rental", label: "Hourly Rentals" },
  ];

  const fromLabel =
    form.tripType === "rental"
      ? "Pickup City"
      : form.tripType === "airport" && airportTransferType === "pickup"
      ? "From Airport"
      : "From";

  const toLabel =
    form.tripType === "airport" && airportTransferType === "drop"
      ? "To Airport"
      : "To";

  const formLayoutClass = `modify-search__form--${form.tripType}${
    (form.tripType === "one-way" || form.tripType === "round-trip") && form.hasStop ? "-stop" : ""
  }`;

  const cleanStopsCount = stops.filter(s => s.trim() !== "").length;

  const formatDateDisplay = (dateStr) => {
    if (!dateStr) return "Select Date";
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="modify-search__container">
      <div className="modify-search__tabs-row">
        <div className="modify-search__trip-select-wrapper">
          <label htmlFor="modify-trip-type" className="modify-search__trip-label">
            Trip Type
          </label>
          <select
            id="modify-trip-type"
            value={form.tripType}
            onChange={(e) => updateField("tripType", e.target.value)}
            className="modify-search__trip-dropdown"
          >
            {tabs.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {(form.tripType === "one-way" || form.tripType === "round-trip") && (
          <div className="modify-search__stop-toggle">
            <button
              type="button"
              className={`modify-search__stop-btn ${form.hasStop ? "active" : ""}`}
              onClick={() => setShowStopModal(true)}
            >
              <span>{form.hasStop ? `${cleanStopsCount} Stop(s) Planned` : "Add Stop"}</span>
            </button>
          </div>
        )}
      </div>

      {form.tripType === "airport" && (
        <div className="modify-search__airport-sub">
          <label className="modify-search__radio-label">
            <input
              type="radio"
              name="airport-type"
              checked={airportTransferType === "pickup"}
              onChange={() => setAirportTransferType("pickup")}
            />
            <span>Pickup from Airport</span>
          </label>
          <label className="modify-search__radio-label">
            <input
              type="radio"
              name="airport-type"
              checked={airportTransferType === "drop"}
              onChange={() => setAirportTransferType("drop")}
            />
            <span>Drop to Airport</span>
          </label>
        </div>
      )}

      <form className={`modify-search__form ${formLayoutClass}`} onSubmit={handleSubmit}>
        <div className="modify-search__field" ref={fromRef}>
          <label htmlFor="modify-from">{fromLabel}</label>

          <div className="modify-search__input">
            <MdLocationOn />

            <input
              id="modify-from"
              type="text"
              value={form.from}
              onChange={(e) => {
                updateField("from", e.target.value);
                setShowFromDropdown(true);
              }}
              onFocus={() => setShowFromDropdown(true)}
              placeholder="Pickup location"
              autoComplete="off"
            />
          </div>

          {showFromDropdown && (
            <div className="modify-search__dropdown">
              <div className="modify-search__dropdown-header">
                <span>Select Pickup City / Location</span>
              </div>
              <ul className="modify-search__dropdown-list">
                <li
                  className="modify-search__dropdown-item modify-search__dropdown-item--gps"
                  onClick={() => handleUseCurrentLocation("from")}
                  style={{ background: "#eff6ff", borderBottom: "1px solid #dbeafe" }}
                >
                  <div className="modify-search__dropdown-text" style={{ color: "#2563eb", fontWeight: 700 }}>
                    <span>📍 {isDetectingGps ? "Detecting GPS location..." : "Use current location (GPS)"}</span>
                  </div>
                </li>
                {filteredFromCities.map((item, idx) => (
                  <li
                    key={idx}
                    className="modify-search__dropdown-item"
                    onClick={() => {
                      updateField("from", item.city);
                      setShowFromDropdown(false);
                    }}
                  >
                    <div className="modify-search__dropdown-text">
                      <span className="modify-search__dropdown-name">{item.city}</span>
                      <span className="modify-search__dropdown-sub">{item.label}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {form.tripType !== "rental" && form.tripType !== "airport" && (
          <button
            type="button"
            className="modify-search__swap"
            onClick={handleSwap}
            aria-label="Swap locations"
          >
            <MdSwapHoriz />
          </button>
        )}

        {form.tripType !== "rental" && (
          <div className="modify-search__field" ref={toRef}>
            <label htmlFor="modify-to">{toLabel}</label>

            <div className="modify-search__input">
              <MdLocationOn />

              <input
                id="modify-to"
                type="text"
                value={form.to}
                onChange={(e) => {
                  updateField("to", e.target.value);
                  setShowToDropdown(true);
                }}
                onFocus={() => setShowToDropdown(true)}
                placeholder="Drop location"
                autoComplete="off"
              />
            </div>

            {showToDropdown && (
              <div className="modify-search__dropdown">
                <div className="modify-search__dropdown-header">
                  <span>Select Drop City / Location</span>
                </div>
                <ul className="modify-search__dropdown-list">
                  <li
                    className="modify-search__dropdown-item modify-search__dropdown-item--gps"
                    onClick={() => handleUseCurrentLocation("to")}
                    style={{ background: "#eff6ff", borderBottom: "1px solid #dbeafe" }}
                  >
                    <div className="modify-search__dropdown-text" style={{ color: "#2563eb", fontWeight: 700 }}>
                      <span>📍 {isDetectingGps ? "Detecting GPS location..." : "Use current location (GPS)"}</span>
                    </div>
                  </li>
                  {filteredToCities.map((item, idx) => (
                    <li
                      key={idx}
                      className="modify-search__dropdown-item"
                      onClick={() => {
                        updateField("to", item.city);
                        setShowToDropdown(false);
                      }}
                    >
                      <div className="modify-search__dropdown-text">
                        <span className="modify-search__dropdown-name">{item.city}</span>
                        <span className="modify-search__dropdown-sub">{item.label}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {form.hasStop && (form.tripType === "one-way" || form.tripType === "round-trip") && (
          <div className="modify-search__field" onClick={() => setShowStopModal(true)} style={{ cursor: "pointer" }}>
            <label>Stops</label>
            <div className="modify-search__input">
              <MdLocationOn />
              <span className="modify-search__stops-value">
                {stops.filter(s => s.trim() !== "").join(" → ") || "Click to plan stops"}
              </span>
            </div>
          </div>
        )}

        {/* RENTAL PACKAGE */}
        {form.tripType === "rental" && (
          <div className="modify-search__field">
            <label htmlFor="modify-package">Select Package</label>
            <div className="modify-search__input modify-search__input--picker">
              <select
                id="modify-package"
                value={form.rentalPackage}
                onChange={(e) => updateField("rentalPackage", e.target.value)}
                className="modify-search__select-pkg"
              >
                <option value="4hr-40km">4 Hrs / 40 KM</option>
                <option value="8hr-80km">8 Hrs / 80 KM</option>
                <option value="12hr-120km">12 Hrs / 120 KM</option>
              </select>
            </div>
          </div>
        )}

        {/* JOURNEY DATE */}
        <div className="modify-search__field">
          <label>Journey Date</label>

          <div
            className="modify-search__input modify-search__input--picker"
            onClick={() => setActiveCalendarField(activeCalendarField === "journeyDate" ? null : "journeyDate")}
          >
            <MdCalendarToday />
            <span className="modify-search__date-display">{formatDateDisplay(form.journeyDate)}</span>

            {activeCalendarField === "journeyDate" && (
              <CalendarPicker
                selectedDate={form.journeyDate}
                onChange={(val) => updateField("journeyDate", val)}
                onClose={() => setActiveCalendarField(null)}
              />
            )}
          </div>
        </div>

        {/* RETURN DATE */}
        {form.tripType === "round-trip" && (
          <div className="modify-search__field">
            <label>Return Date</label>

            <div
              className="modify-search__input modify-search__input--picker"
              onClick={() => setActiveCalendarField(activeCalendarField === "returnDate" ? null : "returnDate")}
            >
              <MdCalendarToday />
              <span className="modify-search__date-display">{formatDateDisplay(form.returnDate)}</span>

              {activeCalendarField === "returnDate" && (
                <CalendarPicker
                  selectedDate={form.returnDate}
                  onChange={(val) => updateField("returnDate", val)}
                  onClose={() => setActiveCalendarField(null)}
                />
              )}
            </div>
          </div>
        )}

        {/* DROP DATE */}
        {form.hasStop && form.tripType === "one-way" && (
          <div className="modify-search__field">
            <label>Drop Date</label>

            <div
              className="modify-search__input modify-search__input--picker"
              onClick={() => setActiveCalendarField(activeCalendarField === "dropDate" ? null : "dropDate")}
            >
              <MdCalendarToday />
              <span className="modify-search__date-display">{formatDateDisplay(form.dropDate)}</span>

              {activeCalendarField === "dropDate" && (
                <CalendarPicker
                  selectedDate={form.dropDate}
                  onChange={(val) => updateField("dropDate", val)}
                  onClose={() => setActiveCalendarField(null)}
                />
              )}
            </div>
          </div>
        )}

        {/* PICKUP TIME */}
        <div className="modify-search__field">
          <label htmlFor="modify-time">Pickup Time</label>

          <div
            className="modify-search__input modify-search__input--picker"
            onClick={() => handleInputContainerClick("modify-time")}
          >
            <MdAccessTime />

            <input
              id="modify-time"
              type="time"
              value={form.pickupTime || getCurrentTimeSlot()}
              onChange={(e) => updateField("pickupTime", e.target.value)}
            />
          </div>
        </div>

        {/* DROP TIME */}
        {form.hasStop && form.tripType === "one-way" && (
          <div className="modify-search__field">
            <label htmlFor="modify-drop-time">Drop Time</label>

            <div
              className="modify-search__input modify-search__input--picker"
              onClick={() => handleInputContainerClick("modify-drop-time")}
            >
              <MdAccessTime />

              <input
                id="modify-drop-time"
                type="time"
                value={form.dropTime}
                onChange={(e) => updateField("dropTime", e.target.value)}
              />
            </div>
          </div>
        )}

        {/* SEARCH BUTTON */}
        <button type="submit" className="modify-search__button">
          <MdSearch />
          <span className="modify-search__search">Search</span>
        </button>
      </form>

      {/* OUTSTATION TRIP PLAN MODAL */}
      {showStopModal && (
        <div className="outstation-modal-overlay" onClick={() => setShowStopModal(false)}>
          <div className="outstation-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="outstation-modal-header">
              <h2>Outstation Trip Plan</h2>
              <div className="outstation-modal-toggles">
                <button
                  type="button"
                  className={`outstation-toggle-btn ${form.tripType === "one-way" ? "active" : ""}`}
                  onClick={() => updateField("tripType", "one-way")}
                >
                  <strong>One-way</strong>
                  <span>Get dropped off</span>
                </button>
                <button
                  type="button"
                  className={`outstation-toggle-btn ${form.tripType === "round-trip" ? "active" : ""}`}
                  onClick={() => updateField("tripType", "round-trip")}
                >
                  <strong>Round Trip</strong>
                  <span>Keep cab till return</span>
                </button>
              </div>
            </div>

            <div className="outstation-modal-body">
              <div className="outstation-location-row from-row">
                <div className="outstation-dot-wrapper">
                  <span className="outstation-dot-start"></span>
                  <span className="outstation-line"></span>
                </div>
                <div className="outstation-location-info">
                  <span className="outstation-label">FROM</span>
                  <span className="outstation-value">{form.from || "Enter pickup location"}</span>
                </div>
              </div>

              {stops.map((stop, idx) => (
                <div key={idx} className="outstation-location-row stop-row">
                  <div className="outstation-dot-wrapper">
                    <span className="outstation-stop-number">{idx + 1}</span>
                    <span className="outstation-line"></span>
                  </div>
                  <div className="outstation-location-info">
                    <span className="outstation-label">STOP {idx + 1}</span>
                    <input
                      type="text"
                      className="outstation-stop-input"
                      value={stop}
                      onChange={(e) => {
                        const newStops = [...stops];
                        newStops[idx] = e.target.value;
                        setStops(newStops);
                      }}
                      placeholder="ENTER LOCATION HERE"
                    />
                  </div>
                  <div className="outstation-row-actions">
                    <span className="outstation-drag-handle">
                      <svg width="12" height="18" viewBox="0 0 12 18" fill="none">
                        <circle cx="2" cy="2" r="1.5" fill="#94a3b8"/>
                        <circle cx="2" cy="9" r="1.5" fill="#94a3b8"/>
                        <circle cx="2" cy="16" r="1.5" fill="#94a3b8"/>
                        <circle cx="10" cy="2" r="1.5" fill="#94a3b8"/>
                        <circle cx="10" cy="9" r="1.5" fill="#94a3b8"/>
                        <circle cx="10" cy="16" r="1.5" fill="#94a3b8"/>
                      </svg>
                    </span>
                    <button
                      type="button"
                      className="outstation-row-remove"
                      onClick={() => {
                        const newStops = stops.filter((_, sIdx) => sIdx !== idx);
                        setStops(newStops.length ? newStops : [""]);
                      }}
                    >
                      &times;
                    </button>
                  </div>
                </div>
              ))}

              {form.tripType === "round-trip" && (
                <div className="outstation-location-row return-row">
                  <div className="outstation-dot-wrapper">
                    <span className="outstation-dot-end"></span>
                  </div>
                  <div className="outstation-location-info">
                    <span className="outstation-label">
                      RETURN TO PICKUP LOCATION <span className="roundtrip-badge">Round trip</span>
                    </span>
                    <span className="outstation-value">{form.from || "Enter pickup location"}</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                className="outstation-add-stop-btn"
                onClick={() => setStops([...stops, ""])}
              >
                + Add a stop
              </button>
            </div>

            <div className="outstation-modal-footer">
              <button
                type="button"
                className="outstation-done-btn"
                onClick={() => {
                  updateField("hasStop", stops.filter((s) => s.trim() !== "").length > 0);
                  setShowStopModal(false);
                }}
              >
                DONE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}