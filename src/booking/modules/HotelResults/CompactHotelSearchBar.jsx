import React, { useState, useEffect, useRef } from "react";
import useClickOutside from "../../../components/SearchBar/hooks/useClickOutside";
import Calendar from "../../../components/SearchBar/common/SearchFields/Calendar";
import { formatDisplayDate } from "../../../components/SearchBar/data/dateHelpers";
import RoomsGuestsDropdown from "../../../components/SearchBar/common/SearchFields/TravellerField/RoomsGuestsDropdown";
import api from "../../../services/api";
import "./CompactHotelSearchBar.css";

const PRICE_SLIDER_MIN = 0;
const PRICE_SLIDER_MAX = 50000;
const PRICE_SLIDER_STEP = 500;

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
  const [childrenCount, setChildrenCount] = useState(
    Number(initialSearch?.children) || 0,
  );
  const [roomConfigs, setRoomConfigs] = useState(() => {
    const r = initialSearch?.rooms || 1;
    const a = initialSearch?.adults || initialSearch?.guests || 2;
    const c = initialSearch?.children || 0;
    const count = Math.max(1, Number(r) || 1);
    const totalAdults = Math.max(1, Number(a) || 1);
    const totalChildren = Math.max(0, Number(c) || 0);
    const baseAdults = Math.floor(totalAdults / count);
    const extraAdults = totalAdults % count;
    const baseChildren = Math.floor(totalChildren / count);
    const extraChildren = totalChildren % count;
    return Array.from({ length: count }, (_, i) => ({
      adults: Math.max(1, baseAdults + (i < extraAdults ? 1 : 0)),
      children: baseChildren + (i < extraChildren ? 1 : 0),
    }));
  });
  const [priceRange, setPriceRange] = useState(
    initialSearch?.priceRange || null,
  );
  const [priceMin, setPriceMin] = useState(
    initialSearch?.priceRange?.min ?? PRICE_SLIDER_MIN,
  );
  const [priceMax, setPriceMax] = useState(
    initialSearch?.priceRange?.max ?? PRICE_SLIDER_MAX,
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
      const initialAdults =
        Number(initialSearch.adults || initialSearch.guests) || 2;
      const initialChildren = Number(initialSearch.children) || 0;
      setGuests(initialAdults);
      setChildrenCount(initialChildren);

      const count = Math.max(1, Number(initialSearch.rooms) || 1);
      const totalAdults = Math.max(1, Number(initialAdults) || 1);
      const totalChildren = Math.max(0, Number(initialChildren) || 0);
      const baseAdults = Math.floor(totalAdults / count);
      const extraAdults = totalAdults % count;
      const baseChildren = Math.floor(totalChildren / count);
      const extraChildren = totalChildren % count;
      setRoomConfigs(
        Array.from({ length: count }, (_, i) => ({
          adults: Math.max(1, baseAdults + (i < extraAdults ? 1 : 0)),
          children: baseChildren + (i < extraChildren ? 1 : 0),
        })),
      );

      setPriceRange(initialSearch.priceRange || null);
      setPriceMin(initialSearch.priceRange?.min ?? PRICE_SLIDER_MIN);
      setPriceMax(
        initialSearch.priceRange?.max === Infinity ||
          initialSearch.priceRange?.max == null
          ? PRICE_SLIDER_MAX
          : initialSearch.priceRange.max,
      );
    }
  }, [initialSearch]);

  // Dropdown Open States
  const [activeDropdown, setActiveDropdown] = useState(null); // 'city' | 'checkIn' | 'checkOut' | 'rooms' | 'price' | null
  const [isSticky, setIsSticky] = useState(false);
  const searchBarRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (searchBarRef.current) {
        const rect = searchBarRef.current.getBoundingClientRect();
        setIsSticky(rect.top <= 0);
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useClickOutside(searchBarRef, () => setActiveDropdown(null));

  const [apiCities, setApiCities] = useState([]);
  const [isCityLoading, setIsCityLoading] = useState(false);
  const cityCacheRef = useRef(new Map());

  // Fetch backend popular/query cities in CompactHotelSearchBar
  useEffect(() => {
    if (activeDropdown !== "city") return;

    const q = (destination || "").trim().toLowerCase();
    if (cityCacheRef.current.has(q)) {
      setApiCities(cityCacheRef.current.get(q));
      setIsCityLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsCityLoading(true);

    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/hotels/cities", {
          params: { query: destination || "" },
          signal: controller.signal,
          validateStatus: (status) => status >= 200 && status < 300,
        });

        if (controller.signal.aborted) return;

        if (Array.isArray(data?.cities) && data.cities.length > 0) {
          const mapped = data.cities.map((c) => ({
            city: c.city_name || c.city || c.name,
            state: c.state_province || c.country_code || c.state || "India",
            country: c.country || c.country_name || "India",
            cityId: String(c.city_id || c.id || ""),
          }));
          cityCacheRef.current.set(q, mapped);
          setApiCities(mapped);
        } else {
          cityCacheRef.current.set(q, []);
          setApiCities([]);
        }
      } catch (err) {
        if (err.name !== "CanceledError" && !controller.signal.aborted) {
          setApiCities([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsCityLoading(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [activeDropdown, destination]);

  // Handlers
  const handleSelectCity = (cityObj) => {
    setDestination(cityObj.city);
    setActiveDropdown(null);
  };

  const handleSelectCheckIn = (dateStr) => {
    setCheckInDate(dateStr);
    if (!checkOutDate || dateStr >= checkOutDate) {
      const nextDay = new Date(`${dateStr}T00:00:00`);
      nextDay.setDate(nextDay.getDate() + 1);
      setCheckOutDate(nextDay.toISOString().split("T")[0]);
    }
    setActiveDropdown("checkOut");
  };

  const handleSelectCheckOut = (dateStr) => {
    if (!dateStr || dateStr <= checkInDate) {
      const nextDay = new Date(`${checkInDate}T00:00:00`);
      nextDay.setDate(nextDay.getDate() + 1);
      setCheckOutDate(nextDay.toISOString().split("T")[0]);
    } else {
      setCheckOutDate(dateStr);
    }
    setActiveDropdown(null);
  };

  const handleRoomsGuestsApply = (payload) => {
    setRooms(payload.rooms);
    setGuests(payload.adults);
    setChildrenCount(payload.children);
    setRoomConfigs(payload.roomConfigs);
    if (payload.isExplicitApply) {
      setActiveDropdown(null);
    }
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
        guests: guests + childrenCount,
        adults: guests,
        children: childrenCount,
        priceRange,
      });
    }
  };

  return (
    <div
      className={`compact-hsb-wrapper ${isSticky ? "is-sticky" : ""}`}
      ref={searchBarRef}
    >
      <form className="compact-hsb-container" onSubmit={handleSearchClick}>
        {/* FIELD 1: CITY / AREA / PROPERTY */}
        <div
          className={`compact-hsb-field ${activeDropdown === "city" ? "active" : ""}`}
          onClick={() => setActiveDropdown("city")}
        >
          <span className="common-field-label" style={{ color: "white" }}>
            <i
              className="bi bi-buildings-fill"
              aria-hidden="true"
              style={{ color: "white" }}
            />
            <span>City, Area or Property</span>
          </span>
          <div className="common-big-city" style={{ color: "white" }}>
            {destination}
          </div>
          {/* <span className="common-sub-city">India</span> */}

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
                {(() => {
                  if (isCityLoading) {
                    return (
                      <li className="no-results">
                        <i className="bi bi-arrow-repeat spin" />
                        <span>Searching cities...</span>
                      </li>
                    );
                  }

                  if (apiCities.length === 0) {
                    return (
                      <li className="no-results">
                        <i className="bi bi-geo-off" />
                        <span>No destinations found</span>
                      </li>
                    );
                  }

                  return apiCities.map((c, idx) => {
                    const subtitle =
                      c.area ||
                      (c.state
                        ? `${c.state}, ${c.country || "India"}`
                        : c.country || "India");
                    return (
                      <li
                        key={`${c.city}-${idx}`}
                        onClick={() => handleSelectCity(c)}
                        role="option"
                        tabIndex={0}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleSelectCity(c)
                        }
                      >
                        <div className="icon-badge">
                          <i
                            className="bi bi-geo-alt-fill"
                            aria-hidden="true"
                          />
                        </div>
                        <div>
                          <strong>{c.city}</strong>
                          <small>{subtitle}</small>
                        </div>
                      </li>
                    );
                  });
                })()}
              </ul>
            </div>
          )}
        </div>

        {/* FIELD 2: CHECK-IN */}
        <div
          className={`compact-hsb-field ${activeDropdown === "checkIn" ? "active" : ""}`}
          onClick={() => setActiveDropdown("checkIn")}
        >
          <span className="common-field-label" style={{ color: "white" }}>
            <i
              className="bi bi-calendar-check-fill"
              aria-hidden="true"
              style={{ color: "white" }}
            />
            <span>Check-In</span>
          </span>
          <div className="common-big-city" style={{ color: "white" }}>
            {formatDisplayDate(checkInDate)}
          </div>

          {activeDropdown === "checkIn" && (
            <div
              className="fsb-dropdown fsb-calendar-dropdown"
              onClick={(e) => e.stopPropagation()}
            >
              <Calendar
                selectedDate={checkInDate}
                startDate={checkInDate}
                endDate={checkOutDate}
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
          <span className="common-field-label" style={{ color: "white" }}>
            <i
              className="bi bi-calendar-x-fill"
              aria-hidden="true"
              style={{ color: "white" }}
            />
            <span>Check-out</span>
          </span>
          <div className="common-big-city" style={{ color: "white" }}>
            {formatDisplayDate(checkOutDate)}
          </div>
          {activeDropdown === "checkOut" && (
            <div
              className="fsb-dropdown fsb-calendar-dropdown"
              onClick={(e) => e.stopPropagation()}
            >
              <Calendar
                selectedDate={checkOutDate}
                startDate={checkInDate}
                endDate={checkOutDate}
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
          <span className="common-field-label" style={{ color: "white" }}>
            <i
              className="bi bi-people-fill"
              aria-hidden="true"
              style={{ color: "white" }}
            />
            <span>Rooms & Guests</span>
          </span>
          <div className="common-big-city" style={{ color: "white" }}>
            {rooms}{" "}
            <span className="compact-hsb-unit" style={{ color: "white" }}>
              Room{rooms > 1 ? "s" : ""}
            </span>
            , {guests + childrenCount}{" "}
            <span className="compact-hsb-unit" style={{ color: "white" }}>
              Guest{guests + childrenCount > 1 ? "s" : ""}
            </span>
          </div>

          {activeDropdown === "rooms" && (
            <RoomsGuestsDropdown
              initialRooms={roomConfigs}
              onApply={handleRoomsGuestsApply}
              onCancel={() => setActiveDropdown(null)}
            />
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
