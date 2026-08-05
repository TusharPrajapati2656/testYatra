import { useState } from "react";
import useFlightSearch from "../../hooks/useFlightSearch";

import ServiceNavbar from "./common/SearchBar/ServiceNavbar";
import SearchFields from "./common/SearchFields";
import FareSection from "./common/FareSection/FareSection";
import MultiCityPanel from "./common/MultiCityPanel";

import { CITIES } from "../../constants/flight/cities";
import { FARE_TYPES } from "../../constants/flight/fareTypes";
import { POPULAR_ROUTES } from "../../constants/flight/popularRoutes";
import { addDays, getToday } from "../../utils/flight/dateUtils";
import { findCityByCode } from "../../utils/flight/cityUtils";

import { toBarTripType, toAppTripType } from "../../utils/flight/tripUtils";
import TripTypeSelector from "./common/Dropdown/TripTypeSelector";

import { filterItems } from "./common/Dropdown/utils/dropdownHelpers";
import { useAuth } from "../../context/useAuth";
import { searchToParams } from "../../booking/shared/bookingData";
import SearchBenefitsBar from "./common/SearchBenefitsBar/SearchBenefitsBar";
import "./FlightSearchBar.css";
import { useNavigate } from "react-router-dom";


export default function FlightSearchBar({ initialSearch, onSearch }) {
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();

  const search = useFlightSearch({
    initialSearch,
    CITIES,
    addDays,
    findCityByCode,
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
        date: initialSearch?.departure || "2026-07-12",
      },
      {
        from: initialSearch?.to || "BOM",
        to: "BLR",
        date: addDays(initialSearch?.departure || "2026-07-12", 2),
      },
    ],
  );

  const [fareType, setFareType] = useState("Regular");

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
          to: CITIES.find((city) => city.code !== last.to)?.code || "DEL",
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
    // shareable and survives a refresh instead of living only in memory.
    navigate(`/flights?${searchToParams(searchData).toString()}`);
  };

  const handlePopularRoute = (route) => {
    const fromCity = CITIES.find((city) => city.code === route.from);
    const toCity = CITIES.find((city) => city.code === route.to);

    if (!fromCity || !toCity) return;

    // Update From & To
    setFrom({ ...fromCity });
    setTo({ ...toCity });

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
                from: fromCity.code,
                to: toCity.code,
              }
            : segment,
        ),
      );
    }
  };

  return (
    <div className="landing-card">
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
          cities={CITIES}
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
      <SearchBenefitsBar />
    </div>
  );
}
