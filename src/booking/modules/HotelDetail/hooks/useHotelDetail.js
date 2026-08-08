import { useState, useEffect } from "react";
import api from "../../../../services/api";
import { hotelList } from "../../../shared/bookingData";
import { getCachedHotel, hydratePropertyData } from "../helpers";

export function useHotelDetail(code, city) {
  const [hotel, setHotel] = useState(() => {
    const cached = getCachedHotel(code);
    if (cached) return hydratePropertyData(cached, {}, code, city);
    const staticMatch = Array.isArray(hotelList)
      ? hotelList.find((h) => String(h.id) === String(code)) || hotelList[0]
      : null;
    return hydratePropertyData({}, staticMatch || {}, code, city);
  });
  const [loading, setLoading] = useState(!hotel);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedRoomIndex, setSelectedRoomIndex] = useState(0);

  useEffect(() => {
    let alive = true;
    const baseHotel = getCachedHotel(code);

    // Only invoke live backend endpoint if code is a numeric API hotel code (length >= 5)
    const isLiveApiCode = Boolean(code && /^\d{5,}$/.test(String(code)));

    if (!isLiveApiCode) {
      if (alive) {
        const staticMatch = Array.isArray(hotelList)
          ? hotelList.find((h) => String(h.id) === String(code)) || hotelList[0]
          : null;
        setHotel(hydratePropertyData(baseHotel || {}, staticMatch || {}, code, city));
        setLoading(false);
      }
      return;
    }

    const fetchDetails = async () => {
      try {
        const res = await api.get("/hotels/details", {
          params: { hotelCode: code },
          validateStatus: () => true,
        });
        if (
          alive &&
          res.status >= 200 &&
          res.status < 300 &&
          res.data &&
          !res.data.error
        ) {
          setHotel(hydratePropertyData(res.data, baseHotel, code, city));
        } else if (alive) {
          const staticMatch = Array.isArray(hotelList)
            ? hotelList.find((h) => String(h.id) === String(code)) || hotelList[0]
            : null;
          setHotel(hydratePropertyData(baseHotel || {}, staticMatch || {}, code, city));
        }
      } catch {
        if (alive) {
          const staticMatch = Array.isArray(hotelList)
            ? hotelList.find((h) => String(h.id) === String(code)) || hotelList[0]
            : null;
          setHotel(hydratePropertyData(baseHotel || {}, staticMatch || {}, code, city));
        }
      } finally {
        if (alive) setLoading(false);
      }
    };

    fetchDetails();
    return () => {
      alive = false;
    };
  }, [code, city]);

  return {
    hotel,
    loading,
    activeImage,
    setActiveImage,
    selectedRoomIndex,
    setSelectedRoomIndex,
  };
}