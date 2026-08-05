import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { filterItems } from "../utils/searchHelpers";
import { toISODateString } from "../utils/dateHelpers";

const RECENT_STORAGE_KEY = "psb_recent_searches";

const findCityByCode = (cities, code, fallback) =>
  cities.find((c) => c.code === code) || fallback;

export default function usePackageSearch({ initialSearch, cities }) {
  const navigate = useNavigate();

  const [from, setFrom] = useState(
    findCityByCode(cities, initialSearch?.from, cities[0]),
  );
  const [to, setTo] = useState(
    findCityByCode(
      cities,
      initialSearch?.to,
      cities.find((c) => c.city === "Goa"),
    ),
  );
  const [departureDate, setDepartureDate] = useState(
    initialSearch?.departureDate || toISODateString(new Date()),
  );
  const [rooms, setRooms] = useState(initialSearch?.rooms || 1);
  const [adults, setAdults] = useState(initialSearch?.adults || 2);
  const [children, setChildren] = useState(initialSearch?.children || 0);
  const [packageType, setPackageType] = useState(
    initialSearch?.packageType || "Family",
  );
  const [budget, setBudget] = useState(initialSearch?.budget || null);

  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showRoomsGuestsDropdown, setShowRoomsGuestsDropdown] = useState(false);
  const [showBudgetDropdown, setShowBudgetDropdown] = useState(false);

  const [fromQuery, setFromQuery] = useState("");
  const [toQuery, setToQuery] = useState("");

  const [recentSearches, setRecentSearches] = useState([]);

  const fromRef = useRef(null);
  const toRef = useRef(null);
  const calendarRef = useRef(null);
  const roomsGuestsRef = useRef(null);
  const budgetRef = useRef(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem(RECENT_STORAGE_KEY) || "[]",
      );
      setRecentSearches(Array.isArray(stored) ? stored : []);
    } catch {
      setRecentSearches([]);
    }
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (fromRef.current && !fromRef.current.contains(e.target))
        setShowFromDropdown(false);
      if (toRef.current && !toRef.current.contains(e.target))
        setShowToDropdown(false);
      if (calendarRef.current && !calendarRef.current.contains(e.target))
        setShowCalendar(false);
      if (roomsGuestsRef.current && !roomsGuestsRef.current.contains(e.target))
        setShowRoomsGuestsDropdown(false);
      if (budgetRef.current && !budgetRef.current.contains(e.target))
        setShowBudgetDropdown(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const filteredFrom = useMemo(
    () => filterItems(cities, fromQuery, ["city", "code"]),
    [cities, fromQuery],
  );
  const filteredTo = useMemo(
    () => filterItems(cities, toQuery, ["city", "code"]),
    [cities, toQuery],
  );

  const totalGuests = adults + children;

  const swapCities = () => {
    setFrom(to);
    setTo(from);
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

  const handleDateSelect = (newDate) => {
    setDepartureDate(newDate);
    setShowCalendar(false);
  };

  const selectPopularDestination = (dest) => {
    const found = cities.find((c) => c.city === dest.city);
    if (found) setTo(found);
  };

  const saveRecentSearch = (entry) => {
    setRecentSearches((prev) => {
      const deduped = prev.filter(
        (item) =>
          !(item.fromCode === entry.fromCode && item.toCode === entry.toCode),
      );
      const next = [entry, ...deduped].slice(0, 5);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors (e.g. private browsing)
      }
      return next;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleRecentClick = (entry) => {
    setFrom(findCityByCode(cities, entry.fromCode, from));
    setTo(findCityByCode(cities, entry.toCode, to));
    if (entry.departureDate) setDepartureDate(entry.departureDate);
  };

  const handleSearch = (onSearch) => {
    const searchData = {
      from: from.code,
      to: to.code,
      departureDate,
      rooms,
      adults,
      children,
      packageType,
      budget,
    };

    saveRecentSearch({
      fromCode: from.code,
      fromCity: from.city,
      toCode: to.code,
      toCity: to.city,
      departureDate,
    });

    onSearch?.(searchData);
    navigate("/package/goa-beach-escape/hotels", { state: searchData });
  };

  return {
    from,
    setFrom,
    to,
    setTo,
    departureDate,
    rooms,
    adults,
    children,
    packageType,
    setPackageType,
    budget,
    setBudget,

    showFromDropdown,
    setShowFromDropdown,
    showToDropdown,
    setShowToDropdown,
    showCalendar,
    setShowCalendar,
    showRoomsGuestsDropdown,
    setShowRoomsGuestsDropdown,
    showBudgetDropdown,
    setShowBudgetDropdown,

    fromQuery,
    setFromQuery,
    toQuery,
    setToQuery,
    filteredFrom,
    filteredTo,
    totalGuests,

    recentSearches,

    fromRef,
    toRef,
    calendarRef,
    roomsGuestsRef,
    budgetRef,

    swapCities,
    updateRooms,
    updateAdults,
    updateChildren,
    handleDateSelect,
    selectPopularDestination,
    clearRecentSearches,
    handleRecentClick,
    handleSearch,
  };
}
