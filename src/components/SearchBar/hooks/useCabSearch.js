import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { filterItems } from "../utils/searchHelpers";
import { toISODateString } from "../utils/dateHelpers";

// 30-minute increments, e.g. 00:00, 00:30 ... 23:30
export const TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
  const hours = String(Math.floor(i / 2)).padStart(2, "0");
  const minutes = i % 2 === 0 ? "00" : "30";
  return `${hours}:${minutes}`;
});

// Kept verbatim from the original — see dateHelpers.js for why this isn't
// the shared formatter (different parsing/month-name strategy than
// Hotel/Package's display formatters).
const formatDisplayDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = date.toLocaleString("default", { month: "short" });
  return `${day} ${month} '${String(date.getFullYear()).slice(-2)}`;
};

const formatDisplayTime = (value) => {
  if (!value) return "Select time";
  const [hourStr, minute] = value.split(":");
  const hour = Number(hourStr);
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${period}`;
};

export default function useCabSearch({ initialSearch, locations, rentalPackages, defaults }) {
  const navigate = useNavigate();

  const [tripType, setTripType] = useState(initialSearch?.tripType || "one-way");
  const [pickup, setPickup] = useState(initialSearch?.pickup || "");
  const [drop, setDrop] = useState(initialSearch?.drop || "");
  const [pickupDate, setPickupDate] = useState(
    initialSearch?.pickupDate || defaults.pickupDate,
  );
  const [pickupTime, setPickupTime] = useState(
    initialSearch?.pickupTime || defaults.pickupTime,
  );
  const [returnDate, setReturnDate] = useState(initialSearch?.returnDate || "");
  const [rentalPackage, setRentalPackage] = useState(
    initialSearch?.rentalPackage || rentalPackages[0].key,
  );

  const [pickupQuery, setPickupQuery] = useState("");
  const [dropQuery, setDropQuery] = useState("");
  const [showPickupDropdown, setShowPickupDropdown] = useState(false);
  const [showDropDropdown, setShowDropDropdown] = useState(false);
  const [showPickupCalendar, setShowPickupCalendar] = useState(false);
  const [showReturnCalendar, setShowReturnCalendar] = useState(false);
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);

  const [error, setError] = useState("");

  const pickupRef = useRef(null);
  const dropRef = useRef(null);
  const pickupDateRef = useRef(null);
  const returnDateRef = useRef(null);
  const timeRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (pickupRef.current && !pickupRef.current.contains(event.target))
        setShowPickupDropdown(false);
      if (dropRef.current && !dropRef.current.contains(event.target))
        setShowDropDropdown(false);
      if (pickupDateRef.current && !pickupDateRef.current.contains(event.target))
        setShowPickupCalendar(false);
      if (returnDateRef.current && !returnDateRef.current.contains(event.target))
        setShowReturnCalendar(false);
      if (timeRef.current && !timeRef.current.contains(event.target))
        setShowTimeDropdown(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const isRental = tripType === "rental";
  const isRoundTrip = tripType === "round-trip";

  const filteredPickupOptions = useMemo(
    () => filterItems(locations, pickupQuery),
    [locations, pickupQuery],
  );

  const filteredDropOptions = useMemo(
    () => filterItems(locations, dropQuery),
    [locations, dropQuery],
  );

  const handleSwap = () => {
    setPickup(drop);
    setDrop(pickup);
  };

  const handlePickupDateSelect = (value) => {
    setPickupDate(value);
    setShowPickupCalendar(false);
    if (isRoundTrip && returnDate && new Date(value) > new Date(returnDate)) {
      setReturnDate(value);
    }
  };

  const handleTripTypeChange = (key) => {
    setTripType(key);
    setError("");
    if (key === "round-trip" && !returnDate) {
      setReturnDate(pickupDate);
    }
  };

  const selectPickup = (location) => {
    setPickup(location);
    setShowPickupDropdown(false);
    setError("");
  };

  const selectDrop = (location) => {
    setDrop(location);
    setShowDropDropdown(false);
    setError("");
  };

  const selectPickupTime = (slot) => {
    setPickupTime(slot);
    setShowTimeDropdown(false);
  };

  const selectReturnDate = (value) => {
    setReturnDate(value);
    setShowReturnCalendar(false);
  };

  const selectPopularRoute = (route) => {
    setPickup(route.pickup);
    setDrop(route.drop);
    setError("");
  };

  const validate = () => {
    if (!pickup.trim()) return "Please enter a pickup location.";
    if (!isRental && !drop.trim()) return "Please enter a drop location.";
    if (!isRental && pickup.trim().toLowerCase() === drop.trim().toLowerCase())
      return "Pickup and drop locations cannot be the same.";
    if (!pickupDate) return "Please select a pickup date.";
    if (!pickupTime) return "Please select a pickup time.";
    if (isRoundTrip && !returnDate) return "Please select a return date.";
    if (isRoundTrip && new Date(returnDate) < new Date(pickupDate))
      return "Return date cannot be before the pickup date.";
    return "";
  };

  const handleSearch = (onSearch) => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const searchData = {
      pickup: pickup.trim(),
      drop: isRental ? "" : drop.trim(),
      tripType,
      pickupDate,
      pickupTime,
      returnDate: isRoundTrip ? returnDate : "",
      rentalPackage: isRental ? rentalPackage : null,
    };

    onSearch?.(searchData);
    navigate("/cab-results", { state: searchData });
  };

  return {
    tripType,
    pickup,
    drop,
    pickupDate,
    pickupTime,
    returnDate,
    rentalPackage,
    setRentalPackage,
    isRental,
    isRoundTrip,

    pickupQuery,
    setPickupQuery,
    dropQuery,
    setDropQuery,
    showPickupDropdown,
    setShowPickupDropdown,
    showDropDropdown,
    setShowDropDropdown,
    showPickupCalendar,
    setShowPickupCalendar,
    showReturnCalendar,
    setShowReturnCalendar,
    showTimeDropdown,
    setShowTimeDropdown,

    error,

    pickupRef,
    dropRef,
    pickupDateRef,
    returnDateRef,
    timeRef,

    filteredPickupOptions,
    filteredDropOptions,

    handleSwap,
    handlePickupDateSelect,
    handleTripTypeChange,
    selectPickup,
    selectDrop,
    selectPickupTime,
    selectReturnDate,
    selectPopularRoute,
    handleSearch,
    formatDisplayDate,
    formatDisplayTime,
    minDateToday: toISODateString(new Date()),
  };
}
