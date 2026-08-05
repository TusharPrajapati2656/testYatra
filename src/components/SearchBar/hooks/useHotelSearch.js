import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../services/api";
import { filterItems } from "../utils/searchHelpers";
import { toISODateString } from "../utils/dateHelpers";

/**
 * All of Hotel's search state and handlers, extracted from what used to be
 * inline in HotelSearchBar.jsx (city/date/rooms/guests/price/roomType
 * state, the outside-click effect, filtering, and handleSearch) plus what
 * the previous minimal useHotelSearch already owned (calendar visibility +
 * refs). Formatting helpers (formatDate/getMonthDayName) are kept exactly
 * as they were — see dateHelpers.js for why they aren't shared with
 * Cab/Package's similar-looking versions.
 */
export default function useHotelSearch({ initialSearch, cities }) {
  const navigate = useNavigate();

  const [city, setCity] = useState(
    cities.find((item) => item.city === initialSearch.city) || cities[0],
  );
  const [checkIn, setCheckIn] = useState(initialSearch.checkIn);
  const [checkOut, setCheckOut] = useState(initialSearch.checkOut);
  const [rooms, setRooms] = useState(initialSearch.rooms);
  const [adults, setAdults] = useState(initialSearch.adults);
  const [children, setChildren] = useState(initialSearch.children);
  const [priceRange, setPriceRange] = useState(initialSearch.priceRange);
  const [roomType, setRoomType] = useState(initialSearch.roomType);
  const [groupDeals, setGroupDeals] = useState(initialSearch.groupDeals);

  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [showRoomsGuestsDropdown, setShowRoomsGuestsDropdown] = useState(false);
  const [showPriceDropdown, setShowPriceDropdown] = useState(false);
  const [showCheckInCalendar, setShowCheckInCalendar] = useState(false);
  const [showCheckOutCalendar, setShowCheckOutCalendar] = useState(false);

  const [cityQuery, setCityQuery] = useState("");
  const [apiCities, setApiCities] = useState([]);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  const cityRef = useRef(null);
  const roomsGuestsRef = useRef(null);
  const priceRef = useRef(null);
  const startDateRef = useRef(null);
  const endDateRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (cityRef.current && !cityRef.current.contains(e.target)) {
        setShowCityDropdown(false);
      }

      if (
        roomsGuestsRef.current &&
        !roomsGuestsRef.current.contains(e.target)
      ) {
        setShowRoomsGuestsDropdown(false);
      }

      if (priceRef.current && !priceRef.current.contains(e.target)) {
        setShowPriceDropdown(false);
      }

      if (startDateRef.current && !startDateRef.current.contains(e.target)) {
        setShowCheckInCalendar(false);
      }

      if (endDateRef.current && !endDateRef.current.contains(e.target)) {
        setShowCheckOutCalendar(false);
      }
    };

    document.addEventListener("mousedown", handleClick);

    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, []);

  // API driven dynamic city query search
  useEffect(() => {
    if (!cityQuery.trim()) {
      setApiCities([]);
      setIsLoadingCities(false);
      return;
    }
    const controller = new AbortController();
    setIsLoadingCities(true);
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/api/hotels/cities", {
          params: { query: cityQuery },
          signal: controller.signal,
        });
        if (Array.isArray(data?.cities) && data.cities.length > 0) {
          const mapped = data.cities.map((c) => ({
            city: c.city_name || c.city || c.name,
            state: c.country_code || c.state || "India",
            country: c.country_name || c.country || "India",
            properties: c.properties || Math.floor(Math.random() * 200) + 50,
            cityId: c.city_id || c.id,
          }));
          setApiCities(mapped);
        } else {
          setApiCities([]);
        }
      } catch (err) {
        if (err.name !== "CanceledError") setApiCities([]);
      } finally {
        if (!controller.signal.aborted) setIsLoadingCities(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [cityQuery]);

  const filteredCities = useMemo(() => {
    if (cityQuery.trim() && apiCities.length > 0) {
      return apiCities;
    }
    return filterItems(cities, cityQuery, ["city", "state"]);
  }, [cities, cityQuery, apiCities]);

  const totalGuests = adults + children;

  const handleCheckInSelect = (newDate) => {
    setCheckIn(newDate);
    setShowCheckInCalendar(false);
    if (!checkOut || newDate >= checkOut) {
      const nextDay = new Date(`${newDate}T00:00:00`);
      nextDay.setDate(nextDay.getDate() + 1);
      setCheckOut(toISODateString(nextDay));
    }
    setShowCheckOutCalendar(true);
  };

  const handleCheckOutSelect = (newDate) => {
    if (!newDate || newDate <= checkIn) {
      const nextDay = new Date(`${checkIn}T00:00:00`);
      nextDay.setDate(nextDay.getDate() + 1);
      setCheckOut(toISODateString(nextDay));
    } else {
      setCheckOut(newDate);
    }
    setShowCheckOutCalendar(false);
  };

  const updateRooms = (delta, absoluteVal) => {
    if (typeof absoluteVal === "number") {
      setRooms(Math.max(1, Math.min(20, absoluteVal)));
    } else if (typeof delta === "number") {
      setRooms((prev) => Math.max(1, Math.min(20, prev + delta)));
    }
  };

  const updateAdults = (delta, absoluteVal) => {
    if (typeof absoluteVal === "number") {
      setAdults(Math.max(1, Math.min(40, absoluteVal)));
    } else if (typeof delta === "number") {
      setAdults((prev) => Math.max(1, Math.min(40, prev + delta)));
    }
  };

  const updateChildren = (delta, absoluteVal) => {
    if (typeof absoluteVal === "number") {
      setChildren(Math.max(0, Math.min(40, absoluteVal)));
    } else if (typeof delta === "number") {
      setChildren((prev) => Math.max(0, Math.min(40, prev + delta)));
    }
  };

  // Kept verbatim from the original — see dateHelpers.js for why this isn't
  // the shared toISODateString-style helper.
  const handleSearch = (onSearch) => {
    const searchData = {
      city: city.city,
      country: city.country,
      checkIn,
      checkOut,
      rooms,
      adults,
      children,
      priceRange,
      roomType,
      groupDeals,
    };
    onSearch?.(searchData);
    navigate("/hotel-search-results", { state: searchData });
  };

  return {
    city,
    setCity,
    checkIn,
    checkOut,
    rooms,
    adults,
    children,
    priceRange,
    setPriceRange,
    roomType,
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
    totalGuests,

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
  };
}
