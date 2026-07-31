/* ==========================================================================
   Section: Hotel Results Component
   ========================================================================== */

import { useMemo, useState, useRef, useEffect, useCallback } from "react";
import HotelCard from "./HotelCard";
import { hotelLandingCards } from "../../data/hotelData";
import "./HotelResultsSection.css";

function extractCity(hotel) {
  const raw =
    hotel?.state || hotel?.location || hotel?.address || hotel?.city || "";
  if (!raw) return "Other";
  const parts = String(raw)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.at(-1) || "Other";
}

function HotelResultsSection() {
  const [selectedCity, setSelectedCity] = useState("all");
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  /* ------------------------------------------------------------------------
     1. City Data Processing (Sorted & Top 5 Cities Extraction)
     ------------------------------------------------------------------------ */
  const { allCities, top5Cities } = useMemo(() => {
    const cityCounts = {};
    for (const hotel of hotelLandingCards) {
      const city = extractCity(hotel);
      cityCounts[city] = (cityCounts[city] || 0) + 1;
    }

    const sortedCities = Object.keys(cityCounts).sort((a, b) =>
      a.localeCompare(b),
    );

    // Get top 5 most frequent cities for navtabs
    const top5 = Object.entries(cityCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([city]) => city);

    return { allCities: sortedCities, top5Cities: top5 };
  }, []);

  /* ------------------------------------------------------------------------
     2. Filter Logic
     ------------------------------------------------------------------------ */
  const filteredHotels = useMemo(() => {
    if (selectedCity === "all") return hotelLandingCards;
    return hotelLandingCards.filter((h) => extractCity(h) === selectedCity);
  }, [selectedCity]);

  const selectedLabel = selectedCity === "all" ? "All cities" : selectedCity;

  /* ------------------------------------------------------------------------
     3. Dropdown Handlers & Event Listeners
     ------------------------------------------------------------------------ */
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        close();
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") close();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  const handleSelect = (city) => {
    setSelectedCity(city);
    setOpen(false);
  };

  return (
    <section className="hotel-results" aria-labelledby="hotel-section-heading">
      <div className=".offers-section__container">
        <h1 id="hotel-section-heading" className="hotel-section-heading">
          Popular Destination
        </h1>
        <p className="hotel-popular__para">
          Explore the destinations travelers love the most and choose from a
          wide range of hotels that suit every budget, style, and travel
          experience.
        </p>
      </div>
      <div className="hotel-filter__navbars">
        {/* ------------------------------------------------------------------
            Nav Tabs Section (Clean underline tab bar style)
            ------------------------------------------------------------------ */}
        <nav
          className="hotel-results__navtabs"
          aria-label="Popular Destinations Quick Links"
        >
          <button
            type="button"
            className={`hotel-results__tab ${
              selectedCity === "all" ? "is-active" : ""
            }`}
            onClick={() => handleSelect("all")}
          >
            All Offers
          </button>
          {top5Cities.map((city) => (
            <button
              key={city}
              type="button"
              className={`hotel-results__tab ${
                selectedCity === city ? "is-active" : ""
              }`}
              onClick={() => handleSelect(city)}
            >
              {city}
            </button>
          ))}
        </nav>

        {/* ------------------------------------------------------------------
            Filter Dropdown Section
            ------------------------------------------------------------------ */}
        <div className="hotel-results__filter" ref={dropdownRef}>
          <button
            type="button"
            className={`hotel-results__trigger${open ? " is-open" : ""}`}
            onClick={() => setOpen((v) => !v)}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-label={`Filter by city. Current: ${selectedLabel}`}
          >
            <span className="hotel-results__trigger-icon" aria-hidden="true">
              <i className="bi bi-geo-alt-fill" />
            </span>
            <span className="hotel-results__trigger-text">
              <span className="hotel-results__trigger-label">City</span>
              <span className="hotel-results__trigger-value">
                {selectedLabel}
              </span>
            </span>
            <i
              className={`bi bi-chevron-down hotel-results__chevron${
                open ? " is-open" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {open && (
            <ul
              className="hotel-results__menu"
              role="listbox"
              aria-label="Filter hotels by city"
            >
              <li role="option" aria-selected={selectedCity === "all"}>
                <button
                  type="button"
                  className={`hotel-results__option${
                    selectedCity === "all" ? " is-active" : ""
                  }`}
                  onClick={() => handleSelect("all")}
                >
                  <span>All cities</span>
                  <span className="hotel-results__option-count">
                    {hotelLandingCards.length}
                  </span>
                </button>
              </li>
              {allCities.map((city) => {
                const count = hotelLandingCards.filter(
                  (h) => extractCity(h) === city,
                ).length;
                return (
                  <li
                    key={city}
                    role="option"
                    aria-selected={selectedCity === city}
                  >
                    <button
                      type="button"
                      className={`hotel-results__option${
                        selectedCity === city ? " is-active" : ""
                      }`}
                      onClick={() => handleSelect(city)}
                    >
                      <span>{city}</span>
                      <span className="hotel-results__option-count">
                        {count}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* --------------------------------------------------------------------
          Hotels Grid / Empty State
          -------------------------------------------------------------------- */}
      {filteredHotels.length > 0 ? (
        <div className="hotel-results__grid">
          {filteredHotels.map((hotel) => (
            <HotelCard key={hotel.id ?? hotel.code} hotel={hotel} />
          ))}
        </div>
      ) : (
        <div className="hotel-results__empty" role="status">
          <i className="bi bi-buildings" aria-hidden="true" />
          <p>No stays found for this city.</p>
          <button
            type="button"
            className="hotel-results__reset"
            onClick={() => setSelectedCity("all")}
          >
            Show all cities
          </button>
        </div>
      )}
    </section>
  );
}

export default HotelResultsSection;
