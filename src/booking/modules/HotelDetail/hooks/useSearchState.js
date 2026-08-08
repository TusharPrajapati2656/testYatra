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

  const getNextDay = useCallback((dateStr) => {
    if (!dateStr) return "";
    const d = new Date(`${dateStr}T00:00:00`);
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  }, []);

  const currentSearch = useMemo(() => {
    const checkIn = searchState.checkIn || searchState.checkInDate || null;
    const checkOut = searchState.checkOut || searchState.checkOutDate || null;
    const defaultIn = new Date().toISOString().split("T")[0];
    const resolvedIn = checkIn || defaultIn;

    let resolvedOut = checkOut;
    // CheckOut field cannot be less than or equal to checkIn field
    if (!resolvedOut || resolvedOut <= resolvedIn) {
      resolvedOut = getNextDay(resolvedIn);
    }

    return {
      city: searchState.city || searchState.destination || "Mumbai",
      checkIn: resolvedIn,
      checkOut: resolvedOut,
      adults: Number(searchState.adults || searchState.guests || 2),
      rooms: Number(searchState.rooms || 1),
      nightsFromState:
        searchState.nights != null ? Number(searchState.nights) : null,
    };
  }, [searchState, getNextDay]);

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
      let finalIn = currentSearch.checkIn;
      let finalOut = currentSearch.checkOut;

      if (field === "checkIn") {
        finalIn = dateStr;
        if (!finalOut || finalOut <= finalIn) {
          finalOut = getNextDay(finalIn);
        }
      } else if (field === "checkOut") {
        finalOut = dateStr;
        if (!finalOut || finalOut <= finalIn) {
          finalOut = getNextDay(finalIn);
        }
      }

      setSearchState((prev) => {
        const next = {
          ...prev,
          checkIn: finalIn,
          checkOut: finalOut,
        };
        delete next.checkInDate;
        delete next.checkOutDate;
        delete next.nights;
        return next;
      });

      setActiveCalendar(null);
      setNights(calculateNights(finalIn, finalOut));
    },
    [currentSearch.checkIn, currentSearch.checkOut, getNextDay],
  );

  const handleGuestChange = useCallback((val) => {
    setSearchState((prev) => ({ ...prev, adults: val }));
  }, []);

  const updateSearchState = useCallback(
    (newSearch) => {
      const finalIn =
        newSearch.checkIn || newSearch.checkInDate || currentSearch.checkIn;
      let finalOut =
        newSearch.checkOut || newSearch.checkOutDate || currentSearch.checkOut;

      if (!finalOut || finalOut <= finalIn) {
        finalOut = getNextDay(finalIn);
      }

      const calculatedNights = calculateNights(finalIn, finalOut);

      setSearchState((prev) => ({
        ...prev,
        city: newSearch.city || newSearch.destination || prev.city || "Mumbai",
        checkIn: finalIn,
        checkOut: finalOut,
        rooms: Number(newSearch.rooms || prev.rooms || 1),
        adults: Number(
          newSearch.adults || newSearch.guests || prev.adults || 2,
        ),
        nights: calculatedNights,
      }));

      setNights(calculatedNights);
    },
    [currentSearch.checkIn, currentSearch.checkOut, getNextDay],
  );

  return {
    currentSearch,
    nights,
    activeCalendar,
    setActiveCalendar,
    calendarRef,
    handleDateSelect,
    handleGuestChange,
    updateSearchState,
  };
}