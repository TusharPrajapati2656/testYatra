import React, { useEffect, useState } from "react";
import { defaultHotelSearch } from "../../booking/shared/bookingData";
import ServiceNavbar from "./common/SearchBar/ServiceNavbar";
import "./common.css";
import "./HotelSearchBar.css";

import { CityField, DateField, RoomsGuestsField } from "./common/SearchFields";
import OptionPillGroup from "./common/OptionPillGroup/OptionPillGroup";
import PopularSuggestions from "./common/PopularSuggestions/PopularSuggestions";
import SearchButton from "./common/SearchButton";
import Calendar from "./common/SearchFields/Calendar";

import useHotelSearch from "./hooks/useHotelSearch";
import { HOTEL_CITIES, HOTEL_POPULAR_DESTINATIONS } from "./data/hotelCities";
import { formatDateDDMMYYYY, getDayName } from "./utils/dateHelpers";

const PRICE_SLIDER_MIN = 0;
const PRICE_SLIDER_MAX = 50000;
const PRICE_SLIDER_STEP = 500;

/**
 * HotelSearchBar
 * City · dates · rooms/guests · price range slider · search.
 */
export default function HotelSearchBar({
  initialSearch = defaultHotelSearch,
  onSearch,
}) {
  const search = useHotelSearch({ initialSearch, cities: HOTEL_CITIES });
  const {
    city,
    setCity,
    checkIn,
    checkOut,
    rooms,
    adults,
    children,
    priceRange,
    setPriceRange,
    groupDeals,
    setGroupDeals,

    showCityDropdown,
    setShowCityDropdown,
    showRoomsGuestsDropdown,
    setShowRoomsGuestsDropdown,
    showPriceDropdown,
    setShowPriceDropdown,
    showCheckInCalendar,
    setShowCheckInCalendar,
    showCheckOutCalendar,
    setShowCheckOutCalendar,

    cityQuery,
    setCityQuery,
    filteredCities,

    cityRef,
    roomsGuestsRef,
    priceRef,
    startDateRef,
    endDateRef,

    handleCheckInSelect,
    handleCheckOutSelect,
    updateRooms,
    updateAdults,
    updateChildren,
    handleSearch,
  } = search;

  const [priceMin, setPriceMin] = useState(priceRange?.min ?? PRICE_SLIDER_MIN);
  const [priceMax, setPriceMax] = useState(priceRange?.max ?? PRICE_SLIDER_MAX);

  // Sync slider thumbs when panel opens
  useEffect(() => {
    if (!showPriceDropdown) return;
    if (priceRange?.min != null && priceRange?.max != null) {
      setPriceMin(priceRange.min);
      setPriceMax(
        priceRange.max === Infinity ? PRICE_SLIDER_MAX : priceRange.max,
      );
    } else {
      setPriceMin(PRICE_SLIDER_MIN);
      setPriceMax(PRICE_SLIDER_MAX);
    }
  }, [showPriceDropdown, priceRange]);

  const roomTypeOptions = [
    {
      key: "standard",
      value: false,
      label: `Upto ${rooms} Room${rooms > 1 ? "s" : ""}`,
    },
    {
      key: "group",
      value: true,
      label: (
        <>
          Group Deals <span className="hsb-new-badge">new</span>
        </>
      ),
    },
  ];

  const handlePopularDestination = (dest) => {
    const found = HOTEL_CITIES.find((c) => c.city === dest.city);
    if (found) {
      setCity(found);
    } else {
      setCity({ city: dest.city, country: dest.country, cityId: "" });
    }
  };

  const applyPriceRange = () => {
    const isDefault =
      priceMin === PRICE_SLIDER_MIN && priceMax === PRICE_SLIDER_MAX;

    if (isDefault) {
      setPriceRange(null);
    } else {
      setPriceRange({
        min: priceMin,
        max: priceMax,
        label: `₹${priceMin.toLocaleString("en-IN")} – ₹${priceMax.toLocaleString("en-IN")}${
          priceMax >= PRICE_SLIDER_MAX ? "+" : ""
        }`,
      });
    }
    setShowPriceDropdown(false);
  };

  const resetPriceRange = () => {
    setPriceMin(PRICE_SLIDER_MIN);
    setPriceMax(PRICE_SLIDER_MAX);
    setPriceRange(null);
  };

  const onSearchClick = () => {
    // Ensure latest slider values are committed before search
    const isDefault =
      priceMin === PRICE_SLIDER_MIN && priceMax === PRICE_SLIDER_MAX;
    const nextRange = isDefault
      ? null
      : {
          min: priceMin,
          max: priceMax,
          label: `₹${priceMin.toLocaleString("en-IN")} – ₹${priceMax.toLocaleString("en-IN")}${
            priceMax >= PRICE_SLIDER_MAX ? "+" : ""
          }`,
        };

    if (
      nextRange?.min !== priceRange?.min ||
      nextRange?.max !== priceRange?.max
    ) {
      setPriceRange(nextRange);
    }

    handleSearch(onSearch, {
      priceRange: nextRange,
      minPrice: nextRange?.min ?? PRICE_SLIDER_MIN,
      maxPrice: nextRange?.max ?? PRICE_SLIDER_MAX,
    });
  };

  return (
    <div className="landing-card">
      <ServiceNavbar activeTab="hotels" />

      <OptionPillGroup
        options={roomTypeOptions}
        value={groupDeals}
        onChange={setGroupDeals}
        name="hotelType"
        ariaLabel="Room type"
        getOptionValue={(opt) => opt.value}
        classNames={{ row: "hsb-hotel-options" }}
      />

      <div className="common-fields-outer">
        <CityField
          label="City, Property Name Or Location"
          value={city}
          getTitle={(c) => c?.city || ""}
          getSubtitle={(c) =>
            c ? `${c.state ? `${c.state}, ` : ""}${c.country || ""}` : ""
          }
          query={cityQuery}
          setQuery={setCityQuery}
          placeholder="Search city or property..."
          items={filteredCities}
          getItemKey={(c, idx) => c.cityId || c.city || idx}
          renderItem={(c) => (
            <div className="hsb-drop-row">
              <div>
                <div className="hsb-drop-city">{c.city}</div>
                <div className="hsb-drop-sub">
                  {c.state} • {c.properties || 120} properties
                </div>
              </div>
            </div>
          )}
          showDropdown={showCityDropdown}
          fieldRef={cityRef}
          onClick={() => {
            setShowCityDropdown(true);
            setCityQuery("");
          }}
          onSelect={(c) => {
            setCity({
              ...c,
              cityId: String(c.cityId || c.id || ""),
            });
            setShowCityDropdown(false);
          }}
          classNames={{
            label: "common-field-label",
            value: "common-big-city",
            subtitle: "common-sub-city",
            dropdown: "fsb-dropdown",
            dropdownInput: "fsb-dropdown-input",
            dropdownItem: "fsb-dropdown-item",
          }}
        />

        <DateField
          label="Check-In"
          value={checkIn}
          subtitle={checkIn ? getDayName(checkIn) : ""}
          placeholder="Select Date"
          showCalendar={showCheckInCalendar}
          setShowCalendar={setShowCheckInCalendar}
          onDateSelect={handleCheckInSelect}
          minDate={new Date().toISOString().split("T")[0]}
          fieldRef={startDateRef}
          CalendarComponent={Calendar}
          classNames={{
            cell: "common-field-cell",
            inner: "common-field-inner",
            label: "common-field-label",
            value: "common-big-city",
            subtitle: "common-sub-city",
            addLabel: "common-big-city",
            dropdown: "fsb-dropdown fsb-calendar-dropdown",
          }}
        />

        <DateField
          label="Check-Out"
          value={checkOut}
          subtitle={checkOut ? getDayName(checkOut) : ""}
          placeholder="Select Date"
          showCalendar={showCheckOutCalendar}
          setShowCalendar={setShowCheckOutCalendar}
          onDateSelect={handleCheckOutSelect}
          minDate={checkIn}
          fieldRef={endDateRef}
          CalendarComponent={Calendar}
          classNames={{
            cell: "common-field-cell",
            inner: "common-field-inner",
            label: "common-field-label",
            value: "common-big-city",
            subtitle: "common-sub-city",
            addLabel: "common-big-city",
            dropdown: "fsb-dropdown fsb-calendar-dropdown",
          }}
        />

        <RoomsGuestsField
          fieldRef={roomsGuestsRef}
          rooms={rooms}
          adults={adults}
          childrenCount={children}
          onRoomsChange={updateRooms}
          onAdultsChange={updateAdults}
          onChildrenChange={updateChildren}
          adultsSub="18+ yrs"
          childrenSub="2-17 yrs"
          showDropdown={showRoomsGuestsDropdown}
          setShowDropdown={setShowRoomsGuestsDropdown}
        />

        {/* PRICE RANGE — dual slider */}
        <div ref={priceRef} className="common-field-cell">
          <div
            className="common-field-inner"
            onClick={() => setShowPriceDropdown((open) => !open)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setShowPriceDropdown((open) => !open);
              }
            }}
          >
            <div className="common-field-label">Price Per Night</div>
            <div className="common-big-city">
              {priceRange ? priceRange.label : "Any Price"}
            </div>
            <div className="common-sub-city">Select price range</div>
          </div>

          {showPriceDropdown && (
            <div
              className="hsb-price-panel"
              role="dialog"
              aria-label="Select price range"
              onClick={(e) => e.stopPropagation()}
            >
              <fieldset className="hsb-price-fieldset">
                <legend className="hsb-price-legend">Price per night</legend>

                <div className="hsb-price-slider-head">
                  <span className="hsb-price-slider-value">
                    ₹{priceMin.toLocaleString("en-IN")}
                  </span>
                  <span className="hsb-price-slider-sep">–</span>
                  <span className="hsb-price-slider-value">
                    ₹{priceMax.toLocaleString("en-IN")}
                    {priceMax >= PRICE_SLIDER_MAX ? "+" : ""}
                  </span>
                </div>

                <div className="hsb-price-slider-track-wrap">
                  <div className="hsb-price-slider-track" aria-hidden="true">
                    <div
                      className="hsb-price-slider-range"
                      style={{
                        left: `${
                          ((priceMin - PRICE_SLIDER_MIN) /
                            (PRICE_SLIDER_MAX - PRICE_SLIDER_MIN)) *
                          100
                        }%`,
                        width: `${
                          ((priceMax - priceMin) /
                            (PRICE_SLIDER_MAX - PRICE_SLIDER_MIN)) *
                          100
                        }%`,
                      }}
                    />
                  </div>

                  <input
                    type="range"
                    className="hsb-price-slider-input hsb-price-slider-input--min"
                    min={PRICE_SLIDER_MIN}
                    max={PRICE_SLIDER_MAX}
                    step={PRICE_SLIDER_STEP}
                    value={priceMin}
                    aria-label="Minimum price"
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setPriceMin(Math.min(next, priceMax - PRICE_SLIDER_STEP));
                    }}
                  />

                  <input
                    type="range"
                    className="hsb-price-slider-input hsb-price-slider-input--max"
                    min={PRICE_SLIDER_MIN}
                    max={PRICE_SLIDER_MAX}
                    step={PRICE_SLIDER_STEP}
                    value={priceMax}
                    aria-label="Maximum price"
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setPriceMax(Math.max(next, priceMin + PRICE_SLIDER_STEP));
                    }}
                  />
                </div>

                <div className="hsb-price-slider-labels">
                  <span>₹{PRICE_SLIDER_MIN.toLocaleString("en-IN")}</span>
                  <span>₹{PRICE_SLIDER_MAX.toLocaleString("en-IN")}+</span>
                </div>

                <div className="hsb-price-slider-actions">
                  <button
                    type="button"
                    className="hsb-price-reset-btn"
                    onClick={resetPriceRange}
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    className="hsb-price-apply-btn"
                    onClick={applyPriceRange}
                  >
                    Apply
                  </button>
                </div>
              </fieldset>
            </div>
          )}
        </div>
      </div>

      <div className="common-bottom-section">
        <div className="common-filter-box">
          <div className="common-fare-row" />
          <PopularSuggestions
            items={HOTEL_POPULAR_DESTINATIONS}
            getLabel={(dest) => dest.city}
            getKey={(dest, i) => i}
            onSelect={handlePopularDestination}
            rowClassName="common-popular-row"
            itemClassName="common-popular-btn"
          />
        </div>

        <SearchButton
          onSearch={onSearchClick}
          label="Search Hotels"
          classNames={{
            wrapper: "common-searching-btn",
            button: "hsb-search-btn",
            icon: "hsb-search-icon",
          }}
        />
      </div>
    </div>
  );
}
