import React, { useEffect, useRef, useState } from "react";
import { defaultHotelSearch } from "../../booking/shared/bookingData";
import ServiceNavbar from "./common/SearchBar/ServiceNavbar";
import "./common.css";
import "./HotelSearchBar.css";

import { CityField, DateField, RoomsGuestsField } from "./common/SearchFields";
import OptionPillGroup from "./common/OptionPillGroup/OptionPillGroup";
import PopularSuggestions from "./common/PopularSuggestions/PopularSuggestions";
import SearchButton from "./common/SearchButton";
import Calendar from "./common/SearchFields/Calendar";
import SearchBenefitsBar from "./common/SearchBenefitsBar/SearchBenefitsBar";

import useHotelSearch from "./hooks/useHotelSearch";
import { HOTEL_POPULAR_DESTINATIONS } from "./data/hotelCities";
import { formatDateDDMMYYYY, getDayName } from "./utils/dateHelpers";
import cityIcon from "../../assets/icons/city.png";
import calendarIcon from "../../assets/icons/calendar.png";
import guestIcon from "../../assets/icons/guest.png";
import rupeeIcon from "../../assets/icons/rupee.png";
import watchIcon from "../../assets/icons/watch.png";

const PRICE_SLIDER_MIN = 0;
const PRICE_SLIDER_MAX = 50000;
const PRICE_SLIDER_STEP = 500;

const HOURLY_DURATIONS = [
  { key: "3h", label: "3 Hours", desc: "Quick freshen up" },
  { key: "6h", label: "6 Hours", desc: "Day stay flex" },
  { key: "12h", label: "12 Hours", desc: "Half-day stay" },
];

const HOURLY_SLOTS = [
  "08:00 AM",
  "10:00 AM",
  "12:00 PM",
  "02:00 PM",
  "04:00 PM",
  "06:00 PM",
  "08:00 PM",
];

export default function HotelSearchBar({
  initialSearch = defaultHotelSearch,
  onSearch,
}) {
  const search = useHotelSearch({ initialSearch });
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
    isLoadingCities,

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

  const [stayType, setStayType] = useState("stay");
  const [groupCodeInput, setGroupCodeInput] = useState("");
  const [popularExpanded, setPopularExpanded] = useState(true);

  // Hourly Stay state
  const hourlyRef = useRef(null);
  const [hourlyDuration, setHourlyDuration] = useState("3 Hours");
  const [checkInTime, setCheckInTime] = useState("10:00 AM");
  const [showHourlyDropdown, setShowHourlyDropdown] = useState(false);

  useEffect(() => {
    const handleClick = (e) => {
      if (hourlyRef.current && !hourlyRef.current.contains(e.target)) {
        setShowHourlyDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const hotelStayOptions = [
    {
      key: "stay",
      value: "stay",
      label: "Stay",
    },
    {
      key: "hourly",
      value: "hourly",
      label: (
        <>
          Hourly Stay <span className="hsb-new-badge">new</span>
        </>
      ),
    },
    {
      key: "group",
      value: "group",
      label: "Group Code",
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
      stayType,
      groupCode: stayType === "group" ? groupCodeInput : undefined,
      isHourly: stayType === "hourly",
      hourlyDuration: stayType === "hourly" ? hourlyDuration : undefined,
      checkInTime: stayType === "hourly" ? checkInTime : undefined,
      priceRange: nextRange,
      minPrice: nextRange?.min ?? PRICE_SLIDER_MIN,
      maxPrice: nextRange?.max ?? PRICE_SLIDER_MAX,
    });
  };

  return (
    <div className="landing-card">
      <ServiceNavbar activeTab="hotels" />

      <div className="hsb-options-row">
        <OptionPillGroup
          options={hotelStayOptions}
          value={stayType}
          onChange={setStayType}
          name="hotelType"
          ariaLabel="Hotel stay type"
          getOptionValue={(opt) => opt.value}
          classNames={{ row: "hsb-hotel-options" }}
        />

        {stayType === "group" && (
          <div className="hsb-group-code-wrap">
            <i className="bi bi-ticket-perforated-fill" aria-hidden="true" />
            <input
              type="text"
              className="hsb-group-code-input"
              placeholder="Enter Group / Corporate Code"
              value={groupCodeInput}
              onChange={(e) => setGroupCodeInput(e.target.value)}
            />
            {groupCodeInput && (
              <span className="hsb-group-code-badge">
                <i className="bi bi-check-circle-fill" /> Code Applied
              </span>
            )}
          </div>
        )}
      </div>

      <div className="common-fields-outer">
        <CityField
          label="City, Property Name Or Location"
          icon={cityIcon}
          value={city}
          getTitle={(c) => c?.city || ""}
          getSubtitle={(c) =>
            c ? `${c.state ? `${c.state}, ` : ""}${c.country || ""}` : ""
          }
          query={cityQuery}
          setQuery={setCityQuery}
          placeholder="Search city or property..."
          items={filteredCities}
          isLoading={isLoadingCities}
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
          icon={calendarIcon}
          value={checkIn}
          subtitle={checkIn ? getDayName(checkIn) : ""}
          placeholder="Select Date"
          showCalendar={showCheckInCalendar}
          setShowCalendar={setShowCheckInCalendar}
          onDateSelect={handleCheckInSelect}
          minDate={new Date().toISOString().split("T")[0]}
          startDate={checkIn}
          endDate={checkOut}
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

        {stayType === "hourly" ? (
          <div ref={hourlyRef} className="common-field-cell">
            <div
              className="common-field-inner"
              onClick={() => setShowHourlyDropdown((prev) => !prev)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setShowHourlyDropdown((prev) => !prev);
                }
              }}
            >
              <div className="common-field-label">
                <span className="common-field-icon">
                  <img
                    src={watchIcon}
                    alt="Watch"
                    className="common-field-icon-img"
                  />
                </span>
                <span>Duration &amp; Time</span>
              </div>
              <div className="common-big-city">
                {hourlyDuration} • {checkInTime}
              </div>
              <div className="common-sub-city">
                Tap to select duration & slot
              </div>
            </div>

            {showHourlyDropdown && (
              <div
                className="hsb-hourly-panel"
                role="dialog"
                aria-label="Select stay duration and check-in time"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="hsb-hourly-section">
                  <span className="hsb-hourly-title">Select Duration</span>
                  <div className="hsb-hourly-duration-grid">
                    {HOURLY_DURATIONS.map((dur) => (
                      <button
                        key={dur.key}
                        type="button"
                        className={`hsb-hourly-dur-btn ${hourlyDuration === dur.label ? "hsb-hourly-dur-active" : ""}`}
                        onClick={() => setHourlyDuration(dur.label)}
                      >
                        <span className="hsb-hourly-dur-label">
                          {dur.label}
                        </span>
                        <span className="hsb-hourly-dur-desc">{dur.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="hsb-hourly-section">
                  <span className="hsb-hourly-title">
                    Select Check-in Time Slot
                  </span>
                  <div className="hsb-hourly-slots-grid">
                    {HOURLY_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        className={`hsb-hourly-slot-btn ${checkInTime === slot ? "hsb-hourly-slot-active" : ""}`}
                        onClick={() => setCheckInTime(slot)}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="hsb-hourly-apply-btn"
                  onClick={() => setShowHourlyDropdown(false)}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        ) : (
          <DateField
            label="Check-Out"
            icon={calendarIcon}
            value={checkOut}
            subtitle={checkOut ? getDayName(checkOut) : ""}
            placeholder="Select Date"
            showCalendar={showCheckOutCalendar}
            setShowCalendar={setShowCheckOutCalendar}
            onDateSelect={handleCheckOutSelect}
            minDate={checkIn}
            startDate={checkIn}
            endDate={checkOut}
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
        )}

        <RoomsGuestsField
          fieldRef={roomsGuestsRef}
          icon={guestIcon}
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
            <div className="common-field-label">
              <img src={rupeeIcon} alt="" className="common-field-icon-img" />
              <span>
                {stayType === "hourly" ? "Price Per Slot" : "Price Per Night"}
              </span>
            </div>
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
                <legend className="hsb-price-legend">
                  {stayType === "hourly" ? "Price per slot" : "Price per night"}
                </legend>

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
        <PopularSuggestions
          label="Popular Searches"
          variant="card"
          items={HOTEL_POPULAR_DESTINATIONS}
          getLabel={(d) => d.city}
          getSubtitle={(d) => d.tagline}
          getIcon={(d) => d.icon}
          getKey={(d) => d.city}
          onSelect={handlePopularDestination}
        />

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
      <SearchBenefitsBar />
    </div>
  );
}
