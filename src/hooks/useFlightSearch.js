import { useState, useRef, useEffect } from "react";
import { filterItems } from "../components/SearchBar/common/Dropdown/utils/dropdownHelpers";
import api from "../services/api";
import { addDays, getToday } from "../utils/flight/dateUtils";

function useFlightSearch({
  initialSearch,
  CITIES,
  addDays,
  findCityByCode,
  toBarTripType,
}) {
  // -----------------------------
  // Search States
  // -----------------------------
  const [tripType, setTripType] = useState(
    toBarTripType(initialSearch?.tripType),
  );

  const [from, setFrom] = useState(
    findCityByCode(initialSearch?.from, CITIES, CITIES[0]),
  );

  const [to, setTo] = useState(
    findCityByCode(initialSearch?.to, CITIES, CITIES[1]),
  );

  const [departure, setDeparture] = useState(
    initialSearch?.departure || getToday(),
  );

  const [returnDate, setReturnDate] = useState(
    initialSearch?.returnDate || addDays(getToday(), 7),
  );

  const [travellers, setTravellers] = useState({
    adults: initialSearch?.adults || 1,
    children: initialSearch?.children || 0,
    infants: initialSearch?.infants || 0,
  });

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

    setFrom(findCityByCode(initialSearch.from, CITIES, CITIES[0]));

    setTo(findCityByCode(initialSearch.to, CITIES, CITIES[1]));

    setDeparture(initialSearch.departure || "2026-07-12");

    setReturnDate(initialSearch.returnDate || "2026-07-18");

    setTravellers({
      adults: initialSearch.adults || 1,
      children: initialSearch.children || 0,
      infants: initialSearch.infants || 0,
    });

    setCabinClass(initialSearch.cabin || "Economy");
  }, [initialSearch]);

  // -----------------------------
  // Derived Values
  // -----------------------------

  const [filteredFrom, setFilteredFrom] = useState([]);
  const [filteredTo, setFilteredTo] = useState([]);
  const [isLoadingFrom, setIsLoadingFrom] = useState(false);
  const [isLoadingTo, setIsLoadingTo] = useState(false);

  // Airport suggestions are intentionally fetched from travel_backend instead
  // of the static CITIES list. The UI receives the same city/code/country
  // shape that CityField already renders.
  useEffect(() => {
    if (!fromQuery.trim()) {
      setFilteredFrom([]);
      setIsLoadingFrom(false);
      return;
    }
    const controller = new AbortController();
    setIsLoadingFrom(true);
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/api/flights/cities", {
          params: { query: fromQuery },
          signal: controller.signal,
        });
        setFilteredFrom((data.cities || []).map((city) => ({
          code: city.city_code,
          city: city.city_name,
          country: city.country_code || "",
          airport: city.country_code ? `Country: ${city.country_code}` : "Airport information",
        })));
      } catch (error) {
        if (error.name !== "CanceledError") setFilteredFrom([]);
      } finally {
        if (!controller.signal.aborted) setIsLoadingFrom(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fromQuery]);

  useEffect(() => {
    if (!toQuery.trim()) {
      setFilteredTo([]);
      setIsLoadingTo(false);
      return;
    }
    const controller = new AbortController();
    setIsLoadingTo(true);
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/api/flights/cities", {
          params: { query: toQuery },
          signal: controller.signal,
        });
        setFilteredTo((data.cities || []).map((city) => ({
          code: city.city_code,
          city: city.city_name,
          country: city.country_code || "",
          airport: city.country_code ? `Country: ${city.country_code}` : "Airport information",
        })));
      } catch (error) {
        if (error.name !== "CanceledError") setFilteredTo([]);
      } finally {
        if (!controller.signal.aborted) setIsLoadingTo(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [toQuery]);

  const totalTravellers =
    travellers.adults + travellers.children + travellers.infants;

  // -----------------------------
  // Handlers
  // -----------------------------

  const swapCities = () => {
    setFrom(to);
    setTo(from);
  };

  const updateTraveller = (type, delta) => {
    setTravellers((prev) => {
      const next = {
        ...prev,
        [type]: Math.max(0, prev[type] + delta),
      };

      if (next.adults < 1) next.adults = 1;

      return next;
    });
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
      (!returnDate || new Date(date) > new Date(returnDate))
    ) {
      setReturnDate(date);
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
    isLoadingFrom,
    isLoadingTo,

    totalTravellers,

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
