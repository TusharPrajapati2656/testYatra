import { useEffect, useRef, useState } from "react";
import useFlightSearch from "../../hooks/useFlightSearch";

import ServiceNavbar from "./common/SearchBar/ServiceNavbar";
import SearchFields from "./common/SearchFields";
import FareSection from "./common/FareSection/FareSection";
import SearchButton from "./common/FareSection/SearchButton";
import MultiCityPanel from "./common/MultiCityPanel";

import { CITIES as MULTI_CITY_CITIES } from "../../constants/flight/cities";
import { FARE_TYPES } from "../../constants/flight/fareTypes";
import { POPULAR_ROUTES } from "../../constants/flight/popularRoutes";
import { addDays, getToday } from "../../utils/flight/dateUtils";

import { toBarTripType, toAppTripType } from "../../utils/flight/tripUtils";
import TripTypeSelector from "./common/Dropdown/TripTypeSelector";

import { useAuth } from "../../context/AuthContext";
import { searchToParams } from "../../booking/shared/bookingData";
import "./FlightSearchBar.css";
import { useNavigate } from "react-router-dom";


export default function FlightSearchBar({ initialSearch, onSearch, compact = false }) {
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();

  const search = useFlightSearch({
    initialSearch,
    addDays,
    toBarTripType,
  });

  const {
    tripType,
    from,
    setFrom,
    to,
    setTo,
    departure,
    returnDate,
    travellers,
    cabinClass,
    handleTripType,
    formatDate,
    handleDepartureSelect,
    handleReturnSelect,
    updateTraveller,
    swapCities,
    filteredFrom,
    filteredTo,
    totalTravellers,
    fromRef,
    toRef,
    startDateRef,
    endDateRef,
    travellerRef,
    fromQuery,
    setFromQuery,
    toQuery,
    setToQuery,
    showFromDropdown,
    setShowFromDropdown,
    showToDropdown,
    setShowToDropdown,
    showDepartureCalendar,
    setshowDepartureCalendar,
    showReturnCalendar,
    setShowReturnCalendar,
    showTravellerDropdown,
    setShowTravellerDropdown,
  } = search;
  const [multiSegments, setMultiSegments] = useState(
    initialSearch?.segments || [
      {
        from: initialSearch?.from || "DEL",
        to: initialSearch?.to || "BOM",
        date: initialSearch?.departure || getToday(),
      },
      {
        from: initialSearch?.to || "BOM",
        to: "BLR",
        date: addDays(initialSearch?.departure || getToday(), 2),
      },
    ],
  );

  // Defaults to Regular on a fresh search, but keeps whatever was already
  // selected if this bar is re-mounting with a prior search (e.g. the
  // compact bar on the results page) — otherwise picking Student/Senior
  // Citizen/Corporate would silently reset back to Regular.
  const [fareType, setFareType] = useState(initialSearch?.fareType || "Regular");

  const updateSegment = (index, key, value) => {
    setMultiSegments((segments) =>
      segments.map((segment, i) =>
        i === index ? { ...segment, [key]: value } : segment,
      ),
    );
  };

  const addSegment = () => {
    setMultiSegments((segments) => {
      const last = segments[segments.length - 1] || {
        to: to.code,
        date: departure,
      };
      return [
        ...segments,
        {
          from: last.to,
          to: last.to === "DEL" ? "BOM" : "DEL",
          date: addDays(last.date || departure, 1),
        },
      ];
    });
  };

  const removeSegment = (index) => {
    setMultiSegments((segments) => segments.filter((_, i) => i !== index));
  };

  // Search Button Handler
  const handleSearch = () => {
    if (!user) {
      alert("Please login to search flights.");
      openAuth("login");
      return;
    }

    // Multi-city validates/edits its own per-segment from/to elsewhere — this
    // bar's own from/to fields only drive one-way/round-trip searches.
    if (tripType !== "multi-city") {
      if (!from?.code || !to?.code) {
        alert("Please choose both departure and destination cities.");
        return;
      }
      if (from.code === to.code) {
        alert("Departure and destination cities can't be the same.");
        return;
      }
    }

    const searchData = {
      from: from.code,
      to: to.code,
      departure,
      returnDate: tripType === "round-trip" ? returnDate : "",
      tripType: toAppTripType(tripType),
      segments:
        tripType === "multi-city"
          ? multiSegments.map((segment, index) => ({
              ...segment,
              date: segment.date || addDays(departure, index),
            }))
          : undefined,
      adults: travellers.adults,
      children: travellers.children,
      infants: travellers.infants,
      cabin: cabinClass,
      fareType,
    };

    onSearch?.(searchData);
    // URL carries the search too (from/to/departure/...), like MMT/Yatra —
    // shareable and survives a refresh instead of living only in memory.
    navigate(`/flights?${searchToParams(searchData).toString()}`);
  };

  const handlePopularRoute = (route) => {
    // Only codes are needed here; the hook resolves their airport labels from
    // the backend when the selector is opened.
    setFrom({ code: route.from, city: route.from, country: "", airport: "" });
    setTo({ code: route.to, city: route.to, country: "", airport: "" });

    // Close dropdowns if they are open
    setShowFromDropdown(false);
    setShowToDropdown(false);

    // Update multi-city first segment if active
    if (tripType === "multi-city") {
      setMultiSegments((segments) =>
        segments.map((segment, index) =>
          index === 0
            ? {
                ...segment,
                from: route.from,
                to: route.to,
              }
            : segment,
        ),
      );
    }
  };

  // Changing trip type here throws away an existing search's results, so
  // confirm first rather than switching instantly like on the home page.
  const handleCompactTripType = (type) => {
    if (
      type !== tripType &&
      !window.confirm("Are you sure you want to change the trip type?")
    ) {
      return;
    }
    handleTripType(type);
  };

  // The compact "Modify Search" bar (results page) only makes sense to show
  // once something actually differs from the currently active search —
  // otherwise it's just a button sitting there that re-runs the same search.
  const isSearchDirty =
    from.code !== (initialSearch?.from || "") ||
    to.code !== (initialSearch?.to || "") ||
    departure !== (initialSearch?.departure || "") ||
    toAppTripType(tripType) !== (initialSearch?.tripType || "oneway") ||
    (tripType === "round-trip" &&
      returnDate !== (initialSearch?.returnDate || "")) ||
    travellers.adults !== (initialSearch?.adults || 1) ||
    travellers.children !== (initialSearch?.children || 0) ||
    travellers.infants !== (initialSearch?.infants || 0) ||
    cabinClass !== (initialSearch?.cabin || "Economy") ||
    fareType !== (initialSearch?.fareType || "Regular");

  // Pins the field row to the top once scrolled past its natural position —
  // plain CSS `position: sticky` can't do this here because its "stick
  // range" is bounded by its own immediate parent (.fsb-card-compact),
  // which is barely taller than the row itself (ServiceNavbar/TripType
  // above it are short), so it would run out of room and unstick again
  // after a few pixels. `sentinelRef` stays in normal flow permanently
  // (even once the row itself goes position:fixed) so scroll position can
  // still be measured reliably; `fieldsBoxRef` is measured for the pinned
  // width/left/height so the fixed copy lines up exactly with the
  // unpinned one instead of guessing the page's max-width formula.
  const sentinelRef = useRef(null);
  const fieldsBoxRef = useRef(null);
  const [pinned, setPinned] = useState(false);
  const [pinnedRect, setPinnedRect] = useState(null);
  const [fieldsHeight, setFieldsHeight] = useState(0);

  useEffect(() => {
    if (!compact) return;

    const measure = () => {
      if (!fieldsBoxRef.current) return;
      setFieldsHeight(fieldsBoxRef.current.offsetHeight);
      if (!pinned) {
        const rect = fieldsBoxRef.current.getBoundingClientRect();
        setPinnedRect({ left: rect.left, width: rect.width });
      }
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [compact, pinned, isSearchDirty]);

  useEffect(() => {
    if (!compact) return;

    const onScroll = () => {
      if (!sentinelRef.current) return;
      setPinned(sentinelRef.current.getBoundingClientRect().top <= 0);
    };

    onScroll();
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", onScroll, true);
  }, [compact]);

  if (compact) {
    return (
      <div className="fsb-card fsb-card-compact pb-3">
        {/* TOP NAV — lets you jump straight to another vertical (Hotels,
            Cabs, ...) without going back to the home page first. Scrolls
            away normally, not part of the pinned bar below. */}
        <ServiceNavbar activeTab="flights" />

        {/* TRIP TYPE — also scrolls away normally. */}
        <TripTypeSelector tripType={tripType} handleTripType={handleCompactTripType} />

        <div ref={sentinelRef} aria-hidden="true" />

        {/* FIELDS + Modify Search button — the part that pins to the top
            once scrolled (button included, so it stays attached right
            under the fields instead of scrolling off on its own). */}
        <div
          ref={fieldsBoxRef}
          className={pinned ? "fsb-compact-fields-pinned" : ""}
          style={
            pinned && pinnedRect
              ? { position: "fixed", top: 0, left: pinnedRect.left, width: pinnedRect.width }
              : undefined
          }
        >
          <SearchFields {...search} />

          {isSearchDirty && (
            <SearchButton onSearch={handleSearch} label="Modify Search" />
          )}
        </div>
        {pinned && <div style={{ height: fieldsHeight }} aria-hidden="true" />}
      </div>
    );
  }

  return (
    <div className="fsb-card">
      {/* TOP NAV */}
      <ServiceNavbar activeTab="flights" />

      {/* TRIP TYPE */}
      <TripTypeSelector tripType={tripType} handleTripType={handleTripType} />

      {/* FIELDS */}
      <SearchFields {...search} />

      {/* === Multi City Panel === */}
      {tripType === "multi-city" && (
        <MultiCityPanel
          segments={multiSegments}
          cities={MULTI_CITY_CITIES}
          getToday={getToday}
          addSegment={addSegment}
          removeSegment={removeSegment}
          updateSegment={updateSegment}
        />
      )}

      {/* FARE TYPE */}

      <FareSection
        fareTypes={FARE_TYPES}
        fareType={fareType}
        setFareType={setFareType}
        popularRoutes={POPULAR_ROUTES}
        handlePopularRoute={handlePopularRoute}
        handleSearch={handleSearch}
      />
    </div>
  );
}
