import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { defaultHotelSearch } from "../../../shared/bookingData";
import { calculateNights } from "../helpers";

export function useSearchState(hotelSearch) {
  const location = useLocation();
  const calendarRef = useRef(null);
  const [activeCalendar, setActiveCalendar] = useState(null);

  const [searchState, setSearchState] = useState(
    () => location.state || hotelSearch || defaultHotelSearch || {},
  );

  const currentSearch = useMemo(() => {
    const checkIn = searchState.checkIn || searchState.checkInDate || null;
    const checkOut = searchState.checkOut || searchState.checkOutDate || null;
    const defaultIn = new Date().toISOString().split("T")[0];
    const resolvedIn = checkIn || defaultIn;
    const resolvedOut =
      checkOut ||
      (() => {
        const d = new Date(`${resolvedIn}T00:00:00`);
        d.setDate(d.getDate() + 1);
        return d.toISOString().split("T")[0];
      })();

    return {
      city: searchState.city || searchState.destination || "Mumbai",
      checkIn: resolvedIn,
      checkOut: resolvedOut,
      adults: Number(searchState.adults || searchState.guests || 2),
      rooms: Number(searchState.rooms || 1),
      nightsFromState:
        searchState.nights != null ? Number(searchState.nights) : null,
    };
  }, [searchState]);

  const [nights, setNights] = useState(() => {
    if (
      currentSearch.nightsFromState != null &&
      Number.isFinite(currentSearch.nightsFromState) &&
      currentSearch.nightsFromState >= 1
    ) {
      return Math.floor(currentSearch.nightsFromState);
    }
    const hasIncomingDates = Boolean(
      location.state?.checkIn ||
        location.state?.checkInDate ||
        location.state?.checkOut ||
        location.state?.checkOutDate ||
        hotelSearch?.checkIn ||
        hotelSearch?.checkInDate,
    );
    if (hasIncomingDates) {
      return calculateNights(currentSearch.checkIn, currentSearch.checkOut);
    }
    return 1;
  });

  useEffect(() => {
    const onOutside = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setActiveCalendar(null);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const handleDateSelect = useCallback(
    (field, dateStr) => {
      setSearchState((prev) => {
        const next = { ...prev, [field]: dateStr };
        delete next.nights;
        return next;
      });
      setActiveCalendar(null);
      const checkIn = field === "checkIn" ? dateStr : currentSearch.checkIn;
      const checkOut = field === "checkOut" ? dateStr : currentSearch.checkOut;
      setNights(calculateNights(checkIn, checkOut));
    },
    [currentSearch.checkIn, currentSearch.checkOut],
  );

  const handleGuestChange = useCallback((val) => {
    setSearchState((prev) => ({ ...prev, adults: val }));
  }, []);

  return {
    currentSearch,
    nights,
    activeCalendar,
    setActiveCalendar,
    calendarRef,
    handleDateSelect,
    handleGuestChange,
  };
}