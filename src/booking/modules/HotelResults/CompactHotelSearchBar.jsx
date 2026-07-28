import { useState, useEffect, useRef } from "react";
import Calendar from "../../../components/SearchBar/common/SearchFields/Calendar";
import api from "../../../services/api";
import "./CompactHotelSearchBar.css";

function toCity(row) {
  return {
    id: String(row.city_id),
    city: row.city_name,
    state: row.state_province || "",
    country: row.country,
  };
}

// Debounced live city search against the real backend (same endpoint/shape
// used by the home page's HotelSearchBar) — no bundled city list.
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

const formatDisplayDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  return `${String(d.getDate()).padStart(2, "0")} ${d.toLocaleString("en-IN", { month: "short" })}`;
};

export default function CompactHotelSearchBar({ initialSearch, onSearch }) {
  const [city, setCity] = useState(
    initialSearch?.cityId
      ? {
          id: initialSearch.cityId,
          city: initialSearch.destination || initialSearch.city || "",
          state: "",
          country: "",
        }
      : { id: "130443", city: "New Delhi", state: "DELHI", country: "India" },
  );
  const [cityQuery, setCityQuery] = useState("");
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

  const [activeDropdown, setActiveDropdown] = useState(null); // 'city' | 'checkIn' | 'checkOut' | 'rooms' | null
  const searchBarRef = useRef(null);
  const cityOptions = useHotelCitySuggestions(cityQuery);

  useEffect(() => {
    const handleClick = (e) => {
      if (searchBarRef.current && !searchBarRef.current.contains(e.target)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSelectCity = (c) => {
    setCity(c);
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
    onSearch?.({
      destination: city.city,
      city: city.city,
      cityId: city.id,
      cityName: city.city,
      checkInDate,
      checkIn: checkInDate,
      checkOutDate,
      checkOut: checkOutDate,
      rooms,
      guests,
      adults: guests,
    });
  };

  return (
    <div className="compact-hsb-wrapper" ref={searchBarRef}>
      <form className="compact-hsb-container" onSubmit={handleSearchClick}>
        {/* FIELD 1: CITY / AREA / PROPERTY */}
        <div
          className={`compact-hsb-field ${activeDropdown === "city" ? "active" : ""}`}
          onClick={() => {
            setActiveDropdown("city");
            setCityQuery("");
          }}
        >
          <span className="common-field-label">CITY, AREA OR PROPERTY</span>
          <div className="common-big-city">{city.city}</div>
          <span className="compact-hsb-sub">{city.country || "India"}</span>

          {activeDropdown === "city" && (
            <div
              className="compact-hsb-dropdown city-dropdown"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="compact-hsb-search-input-wrap">
                <i className="bi bi-search" />
                <input
                  type="text"
                  placeholder="Where do you want to stay?"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  autoFocus
                />
              </div>
              <ul className="compact-hsb-city-list">
                {cityOptions.map((c) => (
                  <li key={c.id} onClick={() => handleSelectCity(c)}>
                    <i className="bi bi-geo-alt" />
                    <div>
                      <strong>{c.city}</strong>
                      <small>{[c.state, c.country].filter(Boolean).join(", ")}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* FIELD 2: CHECK-IN */}
        <div
          className={`compact-hsb-field ${activeDropdown === "checkIn" ? "active" : ""}`}
          onClick={() => setActiveDropdown("checkIn")}
        >
          <span className="common-field-label">CHECK-IN</span>
          <div className="common-big-city">{formatDisplayDate(checkInDate)}</div>
          <span className="compact-hsb-sub">
            {new Date(checkInDate).toLocaleDateString("en-US", { weekday: "long" })}
          </span>

          {activeDropdown === "checkIn" && (
            <div className="fsb-dropdown fsb-calendar-dropdown" onClick={(e) => e.stopPropagation()}>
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
          <span className="common-field-label">CHECK-OUT</span>
          <div className="common-big-city">{formatDisplayDate(checkOutDate)}</div>
          <span className="compact-hsb-sub">
            {new Date(checkOutDate).toLocaleDateString("en-US", { weekday: "long" })}
          </span>

          {activeDropdown === "checkOut" && (
            <div className="fsb-dropdown fsb-calendar-dropdown" onClick={(e) => e.stopPropagation()}>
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
          <span className="common-field-label">ROOMS & GUESTS</span>
          <div className="common-big-city">
            {rooms} <span className="compact-hsb-unit">Room</span>, {guests}{" "}
            <span className="compact-hsb-unit">Guests</span>
          </div>
          <span className="compact-hsb-sub">Per Room / Night</span>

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
            SEARCH
          </button>
        </div>
      </form>
    </div>
  );
}
