import { useState, useEffect, useRef } from "react";
import ServiceNavbar from "../../../components/SearchBar/common/SearchBar/ServiceNavbar";
import "./hotelSearchForm.css";

// Helper functions for date formatting
const formatDisplayDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = date.toLocaleString("default", { month: "short" });
  return `${day} ${month} '${String(date.getFullYear()).slice(-2)}`;
};

const toISODate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;

// Fallback initial state
const defaultHotelSearch = {
  destination: "Mumbai",
  checkInDate: toISODate(new Date()),
  checkOutDate: toISODate(new Date(Date.now() + 24 * 60 * 60 * 1000)),
  rooms: 1,
  guests: 2,
};

export default function HotelSearchForm({
  initialSearch = defaultHotelSearch,
  onSearch,
  compact = false,
}) {
  const [destination, setDestination] = useState(
    initialSearch?.destination || defaultHotelSearch.destination,
  );
  const [checkInDate, setCheckInDate] = useState(
    initialSearch?.checkInDate || defaultHotelSearch.checkInDate,
  );
  const [checkOutDate, setCheckOutDate] = useState(
    initialSearch?.checkOutDate || defaultHotelSearch.checkOutDate,
  );
  const [rooms, setRooms] = useState(
    initialSearch?.rooms || defaultHotelSearch.rooms,
  );
  const [guests, setGuests] = useState(
    initialSearch?.guests || defaultHotelSearch.guests,
  );

  const [showGuestDropdown, setShowGuestDropdown] = useState(false);
  const [error, setError] = useState("");

  const checkInRef = useRef(null);
  const checkOutRef = useRef(null);
  const guestRef = useRef(null);

  // Close open popovers when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (guestRef.current && !guestRef.current.contains(event.target)) {
        setShowGuestDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleCheckInSelect = (value) => {
    setCheckInDate(value);
    if (checkOutDate && new Date(value) >= new Date(checkOutDate)) {
      const nextDay = new Date(value);
      nextDay.setDate(nextDay.getDate() + 1);
      setCheckOutDate(toISODate(nextDay));
    }
  };

  const validate = () => {
    if (!destination.trim()) return "Please enter a city, property or area.";
    if (!checkInDate) return "Please select a check-in date.";
    if (!checkOutDate) return "Please select a check-out date.";
    if (new Date(checkOutDate) <= new Date(checkInDate))
      return "Check-out date must be after check-in date.";
    return "";
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");

    const searchData = {
      destination: destination.trim(),
      checkInDate,
      checkOutDate,
      rooms,
      guests,
    };

    if (onSearch) onSearch(searchData);
  };

  return (
    <div className={`hsb-card ${compact ? "hsb-compact" : ""}`}>
      {!compact && <ServiceNavbar activeTab="hotels" />}

      <form onSubmit={handleSubmit} className="hsb-form">
        <div className="hsb-search-grid">
          {/* Field 1: City, Property or Area */}
          <div className="hsb-search-field">
            <small>CITY, PROPERTY OR AREA</small>
            <input
              type="text"
              placeholder="e.g. Mumbai, Goa, Taj Hotel"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            />
          </div>

          {/* Field 2: Check-in */}
          <div ref={checkInRef} className="hsb-search-field hsb-popover-anchor">
            <div>
              <small>CHECK-IN</small>
              <div className="hsb-date-trigger">
                {formatDisplayDate(checkInDate) || "Select Date"}
              </div>
            </div>
          </div>

          {/* Field 3: Check-out */}
          <div
            ref={checkOutRef}
            className="hsb-search-field hsb-popover-anchor"
          >
            <small>CHECK-OUT</small>
            <div className="hsb-date-trigger">
              {formatDisplayDate(checkOutDate) || "Select Date"}
            </div>
          </div>

          {/* Field 4: Rooms and Guests */}
          <div ref={guestRef} className="hsb-search-field hsb-popover-anchor">
            <small>ROOMS & GUESTS</small>
            <div
              className="hsb-date-trigger"
              onClick={() => setShowGuestDropdown((prev) => !prev)}
            >
              {rooms} Room{rooms > 1 ? "s" : ""}, {guests} Guest
              {guests > 1 ? "s" : ""}
            </div>
            {showGuestDropdown && (
              <div className="fsb-dropdown hsb-guest-picker">
                <div className="hsb-guest-row">
                  <span>Rooms</span>
                  <div className="hsb-counter">
                    <button
                      type="button"
                      disabled={rooms <= 1}
                      onClick={() => setRooms((r) => Math.max(1, r - 1))}
                    >
                      -
                    </button>
                    <span>{rooms}</span>
                    <button
                      type="button"
                      onClick={() => setRooms((r) => r + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="hsb-guest-row">
                  <span>Guests</span>
                  <div className="hsb-counter">
                    <button
                      type="button"
                      disabled={guests <= 1}
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    >
                      -
                    </button>
                    <span>{guests}</span>
                    <button
                      type="button"
                      onClick={() => setGuests((g) => g + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {error && (
          <p className="hsb-error" role="alert">
            <i className="bi bi-exclamation-circle" aria-hidden="true" />{" "}
            {error}
          </p>
        )}

        {/* CTA Search Button */}
        <div className="hsb-search-btn-wrap">
          <button className="hsb-primary-btn" type="submit">
            <i className="bi bi-search" /> Search Hotels
          </button>
        </div>
      </form>
    </div>
  );
}
