import { useState, useRef, useEffect } from "react";
import api from "../services/api";
import usePopularCities from "./usePopularCities";
import { getToday } from "../utils/flight/dateUtils";
import { getTravellerLimits, getTravellerMessage, applyTravellerDelta } from "../utils/flight/travellerRules";

const emptyCity = { code: "", city: "", country: "", airport: "" };

function toCity(item) {
  return {
    code: item.city_code,
    city: item.city_name,
    country: item.country_code,
    // Backend has no airport_name column yet — placeholder until it's backfilled.
    airport: item.airport_name || `${item.city_name} Airport`,
  };
}

// While the traveller hasn't typed anything, show the cached popular-cities
// list (still sourced from the backend). Once they type, switch to a live
// backend search for that query.
function useCitySuggestions(query, excludedCodes, popularCities) {
  const [remote, setRemote] = useState([]);
  const trimmed = query.trim();

  useEffect(() => {
    if (!trimmed) {
      setRemote([]);
      return;
    }

    const timer = setTimeout(() => {
      api
        .get("/flights/cities", { params: { query: trimmed } })
        .then(({ data }) => setRemote((data?.cities || []).map(toCity)))
        .catch(() => setRemote([]));
    }, 300);

    return () => clearTimeout(timer);
  }, [trimmed]);

  const base = trimmed ? remote : popularCities;
  return base.filter((city) => !excludedCodes.has(city.code));
}

function useFlightSearch({
  initialSearch,
  addDays,
  toBarTripType,
}) {
  // -----------------------------
  // Search States
  // -----------------------------
  const [tripType, setTripType] = useState(
    toBarTripType(initialSearch?.tripType),
  );

  const [from, setFrom] = useState(
    { ...emptyCity, code: initialSearch?.from || "DEL" },
  );

  const [to, setTo] = useState(
    { ...emptyCity, code: initialSearch?.to || "BOM" },
  );

  const [departure, setDeparture] = useState(
    initialSearch?.departure || getToday(),
  );

  const [returnDate, setReturnDate] = useState(
    initialSearch?.returnDate || addDays(getToday(), 1),
  );

  const [travellers, setTravellers] = useState({
    adults: initialSearch?.adults || 1,
    children: initialSearch?.children || 0,
    infants: initialSearch?.infants || 0,
  });

  // Only show a traveller-count validation message once the user has
  // actually touched the counters — a fresh 1-adult default is valid, not
  // something to warn about.
  const [travellerTouched, setTravellerTouched] = useState(false);

  const [cabinClass, setCabinClass] = useState(
    initialSearch?.cabin || "Economy",
  );

  // -----------------------------
  // Dropdown States
  // -----------------------------

  const [showFromDropdown, setShowFromDropdown] = useState(false);

  const [showToDropdown, setShowToDropdown] = useState(false);

  const [showTravellerDropdown, setShowTravellerDropdown] = useState(false);

  const [showDepartureCalendar, setShowDepartureCalendar] = useState(false);

  const [showReturnCalendar, setShowReturnCalendar] = useState(false);

  // -----------------------------
  // Search Query
  // -----------------------------

  const [fromQuery, setFromQuery] = useState("");

  const [toQuery, setToQuery] = useState("");

  // -----------------------------
  // Refs
  // -----------------------------

  const fromRef = useRef(null);

  const toRef = useRef(null);
 
  const startDateRef = useRef(null);

  const endDateRef = useRef(null);

  const travellerRef = useRef(null);

  // -----------------------------
  // Outside Click
  // -----------------------------

  useEffect(() => {
    const handleClick = (e) => {
      if (fromRef.current && !fromRef.current.contains(e.target))
        setShowFromDropdown(false);

      if (toRef.current && !toRef.current.contains(e.target))
        setShowToDropdown(false);

      if (travellerRef.current && !travellerRef.current.contains(e.target))
        setShowTravellerDropdown(false);

      if (startDateRef.current && !startDateRef.current.contains(e.target))
        setShowDepartureCalendar(false);

      if (endDateRef.current && !endDateRef.current.contains(e.target))
        setShowReturnCalendar(false);
    };

    document.addEventListener("mousedown", handleClick);

    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // -----------------------------
  // Update From Initial Search
  // -----------------------------

  useEffect(() => {
    if (!initialSearch) return;

    setTripType(toBarTripType(initialSearch.tripType));

    setFrom({ ...emptyCity, code: initialSearch.from || "DEL" });

    setTo({ ...emptyCity, code: initialSearch.to || "BOM" });

    setDeparture(initialSearch.departure || getToday());

    setReturnDate(initialSearch.returnDate || addDays(getToday(), 1));

    setTravellers({
      adults: initialSearch.adults || 1,
      children: initialSearch.children || 0,
      infants: initialSearch.infants || 0,
    });
    setTravellerTouched(false);

    setCabinClass(initialSearch.cabin || "Economy");
  }, [initialSearch, toBarTripType]);

  // Load labels for preselected or programmatically changed airport codes
  // from the backend too.
  useEffect(() => {
    const loadAirport = async (code, setCity) => {
      try {
        const { data } = await api.get("/flights/cities", { params: { query: code } });
        const match = data?.cities?.find((city) => city.city_code === code);
        if (match) setCity(toCity(match));
      } catch {
        // Keep the code available for a search if airport lookup is unavailable.
      }
    };

    if (from.code && !from.airport) loadAirport(from.code, setFrom);
    if (to.code && !to.airport) loadAirport(to.code, setTo);
  }, [from.code, from.airport, to.code, to.airport]);

  // -----------------------------
  // Derived Values
  // -----------------------------

  const popularCities = usePopularCities();
  const excludedCodes = new Set([from.code, to.code].filter(Boolean));
  const filteredFrom = useCitySuggestions(fromQuery, excludedCodes, popularCities);
  const filteredTo = useCitySuggestions(toQuery, excludedCodes, popularCities);

  const totalTravellers =
    travellers.adults + travellers.children + travellers.infants;

  const travellerLimits = getTravellerLimits(travellers);
  const travellerMessage = travellerTouched ? getTravellerMessage(travellers) : "";

  // -----------------------------
  // Handlers
  // -----------------------------

  const swapCities = () => {
    setFrom(to);
    setTo(from);
  };

  const updateTraveller = (type, delta) => {
    setTravellerTouched(true);
    setTravellers((prev) => applyTravellerDelta(prev, type, delta));
  };

  const formatDate = (value) => {
    if (!value) return "";

    const d = new Date(value);

    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  const handleTripType = (type) => {
    setTripType(type);

    if (type === "one-way") {
      setReturnDate("");
    } else if (!returnDate) {
      setReturnDate(addDays(departure, 2));
    }
  };

  const handleDepartureSelect = (date) => {
    setDeparture(date);

    setShowReturnCalendar(false);

    if (
      tripType === "round-trip" &&
      (!returnDate || new Date(returnDate) <= new Date(date))
    ) {
      setReturnDate(addDays(date, 1));
    }
  };

  const handleReturnSelect = (date) => {
    setReturnDate(date);

    setShowReturnCalendar(false);
  };

  return {
    tripType,
    setTripType,

    from,
    setFrom,

    to,
    setTo,

    departure,
    setDeparture,

    returnDate,
    setReturnDate,

    travellers,
    setTravellers,

    cabinClass,
    setCabinClass,

    fromQuery,
    setFromQuery,

    toQuery,
    setToQuery,

    filteredFrom,
    filteredTo,

    totalTravellers,
    travellerLimits,
    travellerMessage,

    showFromDropdown,
    setShowFromDropdown,

    showToDropdown,
    setShowToDropdown,

    showDepartureCalendar,
    setShowDepartureCalendar,

    showReturnCalendar,
    setShowReturnCalendar,

    showTravellerDropdown,
    setShowTravellerDropdown,

    fromRef,
    toRef,
    startDateRef,
    endDateRef,
    travellerRef,

    swapCities,

    updateTraveller,

    handleTripType,

    handleDepartureSelect,

    handleReturnSelect,

    formatDate,
  };
}

export default useFlightSearch;
