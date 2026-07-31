import { useState, useEffect } from "react";
import api from "../../../../services/api";
import { hotelList } from "../../../shared/bookingData";
import { getCachedHotel, hydratePropertyData } from "../helpers";

export function useHotelDetail(code, city) {
  const [hotel, setHotel] = useState(() => getCachedHotel(code));
  const [loading, setLoading] = useState(!hotel);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedRoomIndex, setSelectedRoomIndex] = useState(0);

  useEffect(() => {
    let alive = true;

    const fetchDetails = async () => {
      const baseHotel = getCachedHotel(code);
      try {
        const { data } = await api.get("/api/hotels/details", {
          params: { hotelCode: code },
        });
        if (alive && data) {
          setHotel(hydratePropertyData(data, baseHotel, code, city));
        }
      } catch {
        if (alive) {
          const staticMatch = Array.isArray(hotelList)
            ? hotelList.find((h) => String(h.id) === String(code)) ||
              hotelList[0]
            : null;
          setHotel(
            hydratePropertyData({}, baseHotel || staticMatch || {}, code, city),
          );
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