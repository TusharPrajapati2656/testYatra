import React, { useState, useEffect, useRef } from "react";
import useClickOutside from "../../../components/SearchBar/hooks/useClickOutside";
import Calendar from "../../../components/SearchBar/common/SearchFields/Calendar";
import { formatDisplayDate } from "../../../components/SearchBar/data/dateHelpers";
import "./CompactHotelSearchBar.css";

// Mock city options matching landing page searchbar setup
const CITY_OPTIONS = [
  { id: 1, city: "Mumbai", area: "Maharashtra, India", code: "BOM" },
  {
    id: 2,
    city: "Delhi",
    area: "National Capital Territory, India",
    code: "DEL",
  },
  { id: 3, city: "Bengaluru", area: "Karnataka, India", code: "BLR" },
  { id: 4, city: "Goa", area: "India", code: "GOI" },
  { id: 5, city: "Hyderabad", area: "Telangana, India", code: "HYD" },
];

export default function CompactHotelSearchBar({ initialSearch, onSearch }) {
  // Field States
  const [destination, setDestination] = useState(
    initialSearch?.destination || initialSearch?.city || "Mumbai",
  );
  const [checkInDate, setCheckInDate] = useState(
    initialSearch?.checkInDate || initialSearch?.checkIn || "2026-06-01",
  );
  const [checkOutDate, setCheckOutDate] = useState(
    initialSearch?.checkOutDate || initialSearch?.checkOut || "2026-06-03",
  );
  const [rooms, setRooms] = useState(Number(initialSearch?.rooms) || 1);
  const [guests, setGuests] = useState(
    Number(initialSearch?.guests || initialSearch?.adults) || 2,
  );

  // Sync state if initialSearch props update externally
  useEffect(() => {
    if (initialSearch) {
      setDestination(
        initialSearch.destination || initialSearch.city || "Mumbai",
      );
      setCheckInDate(
        initialSearch.checkInDate || initialSearch.checkIn || "2026-06-01",
      );
      setCheckOutDate(
        initialSearch.checkOutDate || initialSearch.checkOut || "2026-06-03",
      );
      setRooms(Number(initialSearch.rooms) || 1);
      setGuests(Number(initialSearch.guests || initialSearch.adults) || 2);
    }
  }, [initialSearch]);

  // Dropdown Open States
  const [activeDropdown, setActiveDropdown] = useState(null); // 'city' | 'checkIn' | 'checkOut' | 'rooms' | null
  const searchBarRef = useRef(null);

  useClickOutside(searchBarRef, () => setActiveDropdown(null));

  // Handlers
  const handleSelectCity = (cityObj) => {
    setDestination(cityObj.city);
    setActiveDropdown(null);
  };

  const handleSelectCheckIn = (dateStr) => {
    setCheckInDate(dateStr);
    if (new Date(dateStr) >= new Date(checkOutDate)) {
      const nextDay = new Date(dateStr);
      nextDay.setDate(nextDay.getDate() + 1);
      setCheckOutDate(nextDay.toISOString().split("T")[0]);
    }
    setActiveDropdown("checkOut");
  };

  const handleSelectCheckOut = (dateStr) => {
    setCheckOutDate(dateStr);
    setActiveDropdown(null);
  };

  const handleSearchClick = (e) => {
    e.preventDefault();
    setActiveDropdown(null);
    if (onSearch) {
      onSearch({
        destination,
        city: destination,
        checkInDate,
        checkIn: checkInDate,
        checkOutDate,
        checkOut: checkOutDate,
        rooms,
        guests,
        adults: guests,
      });
    }
  };

  return (
    <div className="compact-hsb-wrapper" ref={searchBarRef}>
      <form className="compact-hsb-container" onSubmit={handleSearchClick}>
        {/* FIELD 1: CITY / AREA / PROPERTY */}
        <div
          className={`compact-hsb-field ${activeDropdown === "city" ? "active" : ""}`}
          onClick={() => setActiveDropdown("city")}
        >
          <span className="common-field-label">City, Area or Property</span>
          <div className="common-big-city">{destination}</div>
          <span className="common-sub-city">India</span>

          {activeDropdown === "city" && (
            <div
              className="compact-hsb-dropdown city-dropdown"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="Select Destination"
            >
              {/* SECTION: Search Input Header */}
              <div className="compact-hsb-search-input-wrap">
                <i className="bi bi-search" aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Where do you want to stay?"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  autoFocus
                  aria-label="Search city or area"
                />
                {destination && (
                  <button
                    type="button"
                    className="clear-btn"
                    onClick={() => setDestination("")}
                    aria-label="Clear search"
                  >
                    <i className="bi bi-x-lg" />
                  </button>
                )}
              </div>

              {/* SECTION: City Options List */}
              <ul className="compact-hsb-city-list" role="listbox">
                {CITY_OPTIONS.filter(
                  (c) =>
                    c.city.toLowerCase().includes(destination.toLowerCase()) ||
                    c.area.toLowerCase().includes(destination.toLowerCase()),
                ).length > 0 ? (
                  CITY_OPTIONS.filter(
                    (c) =>
                      c.city
                        .toLowerCase()
                        .includes(destination.toLowerCase()) ||
                      c.area.toLowerCase().includes(destination.toLowerCase()),
                  ).map((c) => (
                    <li
                      key={c.id}
                      onClick={() => handleSelectCity(c)}
                      role="option"
                      tabIndex={0}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleSelectCity(c)
                      }
                    >
                      <div className="icon-badge">
                        <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                      </div>
                      <div>
                        <strong>{c.city}</strong>
                        <small>{c.area}</small>
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="no-results">
                    <i className="bi bi-geo-off" />
                    <span>No destinations found</span>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        {/* FIELD 2: CHECK-IN */}
        <div
          className={`compact-hsb-field ${activeDropdown === "checkIn" ? "active" : ""}`}
          onClick={() => setActiveDropdown("checkIn")}
        >
          <span className="common-field-label">Check-In</span>
          <div className="common-big-city">
            {formatDisplayDate(checkInDate)}
          </div>
          <span className="common-sub-city">
            {new Date(checkInDate).toLocaleDateString("en-US", {
              weekday: "long",
            })}
          </span>

          {activeDropdown === "checkIn" && (
            <div
              className="fsb-dropdown fsb-calendar-dropdown"
              onClick={(e) => e.stopPropagation()}
            >
              <Calendar
                selectedDate={checkInDate}
                onDateSelect={handleSelectCheckIn}
                minDate={new Date().toISOString().split("T")[0]}
              />
            </div>
          )}
        </div>

        {/* FIELD 3: CHECK-OUT */}
        <div
          className={`compact-hsb-field ${activeDropdown === "checkOut" ? "active" : ""}`}
          onClick={() => setActiveDropdown("checkOut")}
        >
          <span className="common-field-label">Check-out</span>
          <div className="common-big-city">
            {formatDisplayDate(checkOutDate)}
          </div>
          <span className="common-sub-city">
            {new Date(checkOutDate).toLocaleDateString("en-US", {
              weekday: "long",
            })}
          </span>

          {activeDropdown === "checkOut" && (
            <div
              className="fsb-dropdown fsb-calendar-dropdown"
              onClick={(e) => e.stopPropagation()}
            >
              <Calendar
                selectedDate={checkOutDate}
                onDateSelect={handleSelectCheckOut}
                minDate={checkInDate}
              />
            </div>
          )}
        </div>

        {/* FIELD 4: ROOMS & GUESTS */}
        <div
          className={`compact-hsb-field ${activeDropdown === "rooms" ? "active" : ""}`}
          onClick={() => setActiveDropdown("rooms")}
        >
          <span className="common-field-label">Rooms & Guests</span>
          <div className="common-big-city">
            {rooms} <span className="compact-hsb-unit">Room</span>, {guests}{" "}
            <span className="compact-hsb-unit">Guests</span>
          </div>
          <span className="common-sub-city">Per Room / Night</span>

          {activeDropdown === "rooms" && (
            <div
              className="compact-hsb-dropdown rooms-dropdown"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="compact-hsb-counter-row">
                <div>
                  <strong>Rooms</strong>
                  <p>Max 8 rooms</p>
                </div>
                <div className="compact-hsb-counter-ctrl">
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
                    disabled={rooms >= 8}
                    onClick={() => setRooms((r) => Math.min(8, r + 1))}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="compact-hsb-counter-row">
                <div>
                  <strong>Guests</strong>
                  <p>Adults & Children</p>
                </div>
                <div className="compact-hsb-counter-ctrl">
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
                    disabled={guests >= 16}
                    onClick={() => setGuests((g) => Math.min(16, g + 1))}
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="compact-hsb-apply-btn"
                onClick={() => setActiveDropdown(null)}
              >
                APPLY
              </button>
            </div>
          )}
        </div>

        {/* SEARCH BUTTON */}
        <div className="compact-hsb-btn-wrap">
          <button type="submit" className="compact-hsb-search-btn">
            Search
          </button>
        </div>
      </form>
    </div>
  );
}
