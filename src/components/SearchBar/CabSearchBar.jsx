import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import ServiceNavbar from "./common/SearchBar/ServiceNavbar";
import { Calendar } from "./common/SearchFields";
import PopularSuggestions from "./common/popular/PopularSuggestions";


import { getLiveCurrentLocation, searchLiveCities } from "../../services/cityService";
import {
  cabLocations,
  cabPopularRoutes,
  cabRentalPackages,
  cabTripTypes,
  defaultCabSearch,
  getCurrentTimeSlot,
} from "../../pages/Cab/shared/cabData";
import "./CabSearchBar.css";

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
  // Always default to the nearest upcoming 30-min slot from current time
  const [pickupTime, setPickupTime] = useState(
    initialSearch?.pickupTime || getCurrentTimeSlot(),
  );

  // Live clock — updates every 60 s so subtitle stays current
  const [liveClock, setLiveClock] = useState(() => {
    const now = new Date();
    return now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setLiveClock(
        now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
      );
    };
    const id = setInterval(tick, 60000); // update every minute
    return () => clearInterval(id);
  }, []);
  const [returnDate, setReturnDate] = useState(initialSearch?.returnDate || "");
  const [rentalPackage, setRentalPackage] = useState(
    initialSearch?.rentalPackage || cabRentalPackages[0].key,
  );
  const [airportTransferType, setAirportTransferType] = useState("pickup"); // "pickup" or "drop"

  const [pickupQuery, setPickupQuery] = useState("");
  const [dropQuery, setDropQuery] = useState("");
  const [livePickupCities, setLivePickupCities] = useState([]);
  const [liveDropCities, setLiveDropCities] = useState([]);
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
  const currentSlotRef = useRef(null); // ref to scroll time dropdown to NOW

  // Auto-scroll time dropdown to current slot when it opens
  useEffect(() => {
    if (showTimeDropdown && currentSlotRef.current) {
      setTimeout(() => {
        currentSlotRef.current?.scrollIntoView({
          block: "center",
          behavior: "smooth",
        });
      }, 50);
    }
  }, [showTimeDropdown]);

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

  const adjustAirportLocations = (type, transferType) => {
    if (type !== "airport") return;
    const airports = cabLocations.filter((l) => l.toLowerCase().includes("airport"));
    const nonAirports = cabLocations.filter((l) => !l.toLowerCase().includes("airport"));
    
    if (transferType === "pickup") {
      if (!pickup.toLowerCase().includes("airport")) {
        setPickup(airports[0] || "");
      }
      if (drop.toLowerCase().includes("airport")) {
        setDrop(nonAirports[0] || "");
      }
    } else {
      if (!drop.toLowerCase().includes("airport")) {
        setDrop(airports[0] || "");
      }
      if (pickup.toLowerCase().includes("airport")) {
        setPickup(nonAirports[0] || "");
      }
    }
  };

  const [isDetectingGps, setIsDetectingGps] = useState(false);

  const handleUseCurrentLocation = async (targetField = "pickup") => {
    setIsDetectingGps(true);
    try {
      const loc = await getLiveCurrentLocation();
      if (targetField === "pickup") {
        setPickup(loc.city || loc.label);
        setShowPickupDropdown(false);
      } else {
        setDrop(loc.city || loc.label);
        setShowDropDropdown(false);
      }
      setError("");
    } catch (err) {
      setError("Unable to detect current GPS location. Please type location.");
    } finally {
      setIsDetectingGps(false);
    }
  };

  useEffect(() => {
    let active = true;
    const q = pickupQuery.trim();
    if (q.length < 2) {
      setLivePickupCities([]);
      return;
    }
    const timer = setTimeout(() => {
      searchLiveCities(q).then((res) => {
        if (active) setLivePickupCities(res.map((item) => item.label));
      });
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [pickupQuery]);

  useEffect(() => {
    let active = true;
    const q = dropQuery.trim();
    if (q.length < 2) {
      setLiveDropCities([]);
      return;
    }
    const timer = setTimeout(() => {
      searchLiveCities(q).then((res) => {
        if (active) setLiveDropCities(res.map((item) => item.label));
      });
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [dropQuery]);

  const filteredPickupOptions = useMemo(() => {
    const combined = Array.from(new Set([...livePickupCities, ...cabLocations]));
    return combined.filter((location) => {
      const matchesQuery = location.toLowerCase().includes(pickupQuery.toLowerCase());
      if (tripType === "airport") {
        const isAirport = location.toLowerCase().includes("airport");
        return matchesQuery && (airportTransferType === "pickup" ? isAirport : !isAirport);
      }
      return matchesQuery;
    });
  }, [pickupQuery, livePickupCities, tripType, airportTransferType]);

  const filteredDropOptions = useMemo(() => {
    const combined = Array.from(new Set([...liveDropCities, ...cabLocations]));
    return combined.filter((location) => {
      const matchesQuery = location.toLowerCase().includes(dropQuery.toLowerCase());
      if (tripType === "airport") {
        const isAirport = location.toLowerCase().includes("airport");
        return matchesQuery && (airportTransferType === "drop" ? isAirport : !isAirport);
      }
      return matchesQuery;
    });
  }, [dropQuery, liveDropCities, tripType, airportTransferType]);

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
    if (key === "airport") {
      adjustAirportLocations(key, airportTransferType);
    }
  };

  const handleAirportTransferTypeChange = (val) => {
    setAirportTransferType(val);
    adjustAirportLocations("airport", val);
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

    try {
      sessionStorage.setItem("yt_cab_search", JSON.stringify(searchData));
    } catch {}

    onSearch?.(searchData);
    navigate("/cab-results", { state: searchData });
  };

  return (
    <div className="csb-card csb-card-center">
      {/* SERVICE NAVBAR */}
      <ServiceNavbar activeTab="cabs" />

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

      {/* AIRPORT SUB OPTIONS */}
      {tripType === "airport" && (
        <div className="csb-airport-sub-row">
          <label className="csb-airport-radio-label">
            <input
              type="radio"
              name="csbAirportTransferType"
              checked={airportTransferType === "pickup"}
              onChange={() => handleAirportTransferTypeChange("pickup")}
            />
            <span>Pickup from Airport</span>
          </label>
          <label className="csb-airport-radio-label">
            <input
              type="radio"
              name="csbAirportTransferType"
              checked={airportTransferType === "drop"}
              onChange={() => handleAirportTransferTypeChange("drop")}
            />
            <span>Drop to Airport</span>
          </label>
        </div>
      )}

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
              <div
                className="csb-dropdown-item"
                style={{ color: "#2563eb", fontWeight: 600, borderBottom: "1px solid #f1f5f9", gap: "0.5rem" }}
                onClick={() => handleUseCurrentLocation("pickup")}
              >
                <i className="bi bi-crosshair" aria-hidden="true" style={{ fontSize: "1rem" }} />
                {isDetectingGps ? "Detecting GPS live location..." : "📍 Use current location (GPS)"}
              </div>
              <input
                autoFocus
                className="csb-dropdown-input"
                placeholder="Type any city, station or airport..."
                value={pickupQuery}
                onChange={(event) => setPickupQuery(event.target.value)}
              />
              {filteredPickupOptions.length === 0 && (
                <div className="csb-dropdown-empty">No matching locations</div>
              )}
              {filteredPickupOptions.map((location) => {
                const isAirport = location.toLowerCase().includes("airport");
                const isStation = location.toLowerCase().includes("station") || location.toLowerCase().includes("railway");
                const iconClass = isAirport ? "bi bi-airplane-fill" : isStation ? "bi bi-train-front-fill" : "bi bi-geo-alt-fill";
                return (
                  <div
                    key={location}
                    className="csb-dropdown-item"
                    onClick={() => {
                      setPickup(location);
                      setShowPickupDropdown(false);
                      setError("");
                    }}
                  >
                    <i className={iconClass} aria-hidden="true" style={{ color: isAirport ? "#0284c7" : isStation ? "#d97706" : "#475569" }} />
                    <span>{location}</span>
                  </div>
                );
              })}
            </div>
          )}
          {/* SWAP BUTTON */}
          {!isRental && (
            <button
              type="button"
              className="csb-swap"
              aria-label="Swap pickup and drop locations"
              onClick={handleSwap}
            >
              <i className="bi bi-arrow-left-right" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* DROP or RENTAL PACKAGE */}
        {isRental ? (
          <div className="common-field-cell">
            <div className="common-field-inner">
              <div className="csb-field-label">Rental package</div>
              <select
                className="csb-big-value"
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
                <div
                  className="csb-dropdown-item"
                  style={{ color: "#2563eb", fontWeight: 600, borderBottom: "1px solid #f1f5f9", gap: "0.5rem" }}
                  onClick={() => handleUseCurrentLocation("drop")}
                >
                  <i className="bi bi-crosshair" aria-hidden="true" style={{ fontSize: "1rem" }} />
                  {isDetectingGps ? "Detecting GPS live location..." : "📍 Use current location (GPS)"}
                </div>
                <input
                  autoFocus
                  className="csb-dropdown-input"
                  placeholder="Type any city, station or airport..."
                  value={dropQuery}
                  onChange={(event) => setDropQuery(event.target.value)}
                />
                {filteredDropOptions.length === 0 && (
                  <div className="csb-dropdown-empty">
                    No matching locations
                  </div>
                )}
                {filteredDropOptions.map((location) => {
                  const isAirport = location.toLowerCase().includes("airport");
                  const isStation = location.toLowerCase().includes("station") || location.toLowerCase().includes("railway");
                  const iconClass = isAirport ? "bi bi-airplane-fill" : isStation ? "bi bi-train-front-fill" : "bi bi-geo-alt-fill";
                  return (
                    <div
                      key={location}
                      className="csb-dropdown-item"
                      onClick={() => {
                        setDrop(location);
                        setShowDropDropdown(false);
                        setError("");
                      }}
                    >
                      <i className={iconClass} aria-hidden="true" style={{ color: isAirport ? "#0284c7" : isStation ? "#d97706" : "#475569" }} />
                      <span>{location}</span>
                    </div>
                  );
                })}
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
                months={1}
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
              <i className="bi bi-clock" aria-hidden="true" />
              {" "}Now: <strong>{liveClock}</strong>
            </div>
          </div>
          {showTimeDropdown && (
            <div className="csb-dropdown csb-time-dropdown">
              {/* Header showing current actual time */}
              <div className="csb-time-dropdown-header">
                <i className="bi bi-clock-fill" /> Current time: <strong>{liveClock}</strong>
              </div>
              {TIME_SLOTS.map((slot) => {
                const isNow = slot === getCurrentTimeSlot();
                const isSelected = pickupTime === slot;
                return (
                  <div
                    key={slot}
                    ref={isNow ? currentSlotRef : null}
                    className={`csb-dropdown-item${isSelected ? " csb-time-active" : ""}${isNow ? " csb-time-now" : ""}`}
                    onClick={() => {
                      setPickupTime(slot);
                      setShowTimeDropdown(false);
                    }}
                  >
                    {formatDisplayTime(slot)}
                    {isNow && <span className="csb-now-badge">NOW</span>}
                  </div>
                );
              })}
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
                  months={1}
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
          <PopularSuggestions
            label="Popular"
            items={cabPopularRoutes}
            variant="card"
            getKey={(route, i) => i}
            getLabel={(route) => `${route.fromName} → ${route.toName}`}
            getSubtitle={(route) => route.subText}
            getIcon={(route) => route.image}
            onSelect={(route) => {
              setPickup(route.pickup);
              setDrop(route.drop);
              setError("");
            }}
          />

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
