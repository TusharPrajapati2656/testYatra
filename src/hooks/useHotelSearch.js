import React, { useState, useEffect } from "react";
import { useRef } from "react";

const useHotelSearch = () => {
  const [showCheckOutCalendar, setShowCheckOutCalendar] = useState(false);
  const [showCheckInCalendar, setShowCheckInCalendar] = useState(false);

  const startDateRef = useRef(null);
  const endDateRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (startDateRef.current && !startDateRef.current.contains(e.target))
        setShowCheckInCalendar(false);
      if (endDateRef.current && !endDateRef.current.contains(e.target))
        setShowCheckOutCalendar(false);
    };

    document.addEventListener("mousedown", handleClick);

    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return {
    showCheckInCalendar,
    setShowCheckInCalendar,

    showCheckOutCalendar,
    setShowCheckOutCalendar,

    startDateRef,
    endDateRef,
  };
};

export default useHotelSearch;
