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
export default function useHotelSearch({ initialSearch }) {
  const navigate = useNavigate();

  const [city, setCity] = useState(() => ({
    city: initialSearch?.city || "Mumbai",
    state: "Maharashtra",
    country: initialSearch?.country || "India",
    cityId: initialSearch?.cityId || "",
  }));
  const [checkIn, setCheckIn] = useState(initialSearch?.checkIn || "2026-06-01");
  const [checkOut, setCheckOut] = useState(initialSearch?.checkOut || "2026-06-03");
  const [rooms, setRooms] = useState(Number(initialSearch?.rooms) || 1);
  const [adults, setAdults] = useState(Number(initialSearch?.adults) || 2);
  const [children, setChildren] = useState(Number(initialSearch?.children) || 0);
  const [priceRange, setPriceRange] = useState(initialSearch?.priceRange || null);
  const [roomType, setRoomType] = useState(initialSearch?.roomType || "all");
  const [groupDeals, setGroupDeals] = useState(initialSearch?.groupDeals || null);

  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [showRoomsGuestsDropdown, setShowRoomsGuestsDropdown] = useState(false);
  const [showPriceDropdown, setShowPriceDropdown] = useState(false);
  const [showCheckInCalendar, setShowCheckInCalendar] = useState(false);
  const [showCheckOutCalendar, setShowCheckOutCalendar] = useState(false);

  const [cityQuery, setCityQuery] = useState("");
  const [defaultCities, setDefaultCities] = useState([]);
  const [apiCities, setApiCities] = useState([]);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const [cityError, setCityError] = useState(null);

  const cityCacheRef = useRef(new Map());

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

  // Fetch default popular cities from backend when city dropdown opens
  useEffect(() => {
    if (!showCityDropdown) return;
    if (defaultCities.length > 0) return;

    let cancelled = false;
    setIsLoadingCities(true);
    setCityError(null);

    api
      .get("/hotels/cities", {
        params: { query: "" },
        validateStatus: (status) => status >= 200 && status < 300,
      })
      .then(({ data }) => {
        if (cancelled) return;
        if (Array.isArray(data?.cities) && data.cities.length > 0) {
          const mapped = data.cities.map((c) => ({
            city: c.city_name || c.city || c.name,
            state: c.state_province || c.country_code || c.state || "India",
            country: c.country || c.country_name || "India",
            properties: c.properties || 150,
            cityId: String(c.city_id || c.id || ""),
          }));
          setDefaultCities(mapped);
          if (!city?.cityId && mapped[0]) {
            setCity(mapped[0]);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setCityError("Unable to load cities");
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCities(false);
      });

    return () => {
      cancelled = true;
    };
  }, [showCityDropdown, defaultCities.length, city?.cityId]);

  // Debounced backend API city search with request cancellation
  useEffect(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) {
      setApiCities([]);
      return;
    }

    if (cityCacheRef.current.has(q)) {
      setApiCities(cityCacheRef.current.get(q));
      setIsLoadingCities(false);
      return;
    }

    const controller = new AbortController();
    setIsLoadingCities(true);
    setCityError(null);

    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/hotels/cities", {
          params: { query: cityQuery.trim() },
          signal: controller.signal,
          validateStatus: (status) => status >= 200 && status < 300,
        });

        if (controller.signal.aborted) return;

        if (Array.isArray(data?.cities) && data.cities.length > 0) {
          const mapped = data.cities.map((c) => ({
            city: c.city_name || c.city || c.name,
            state: c.state_province || c.country_code || c.state || "India",
            country: c.country || c.country_name || "India",
            properties: c.properties || 100,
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
          setIsLoadingCities(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [cityQuery]);

  const filteredCities = useMemo(() => {
    if (cityQuery.trim()) {
      return apiCities;
    }
    return defaultCities;
  }, [cityQuery, apiCities, defaultCities]);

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
    if (!city || !city.city) return;

    const searchData = {
      city: city.city,
      cityName: city.city,
      cityId: city.cityId || "",
      country: city.country || "India",
      checkIn,
      checkOut,
      rooms: Number(rooms) || 1,
      adults: Number(adults) || 2,
      children: Number(children) || 0,
      priceRange,
      roomType,
      groupDeals,
      hourlyStay: Boolean(groupDeals),
      nationality: "IN",
      currency: "INR",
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
