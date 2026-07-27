import { Navigate, useNavigate } from "react-router-dom";
import { useEffect, useState, useMemo } from "react";
import api from "../../../services/api";
import SeatSelection from "../../../pages/AeroPage/page/SeatSelection/SeatSelect";
import { flights, FLIGHT_STEPS } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import "./SeatPage.css";

export default function SeatPage({ search, booking, travellers, contact, insurance, promo, onSeats, onAddons }) {
  const navigate = useNavigate();

  const effectiveBooking = useMemo(() => {
    if (booking?.flight) return booking;
    try {
      const stored = sessionStorage.getItem("yt_flight_booking");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.flight) return parsed;
      }
    } catch {}
    return booking;
  }, [booking]);

  const [remoteSeats, setRemoteSeats] = useState(null);
  const [remoteBaggage, setRemoteBaggage] = useState([]);
  const [remoteMeals, setRemoteMeals] = useState([]);
  const [seatError, setSeatError] = useState("");

  useEffect(() => {
    if (!effectiveBooking.flight?.resultIndex) return;
    api.post("/api/flights/ssr", {
      resultIndex: effectiveBooking.flight.resultIndex,
      traceId: effectiveBooking.flight.traceId,
    }).then(({ data }) => {
      const seats = (data.segments || []).flatMap((segment) => segment.seats || []).map((seat) => ({
        id: seat.code,
        row: seat.row,
        price: seat.price || 0,
        occupied: !(seat.available || Number(seat.raw?.AvailablityType ?? seat.raw?.AvailabilityType) === 1),
        selected: false,
        passengerId: null,
        category: seat.category,
        raw: seat.raw,
        column: seat.col,
      }));
      if (seats.length) setRemoteSeats(seats);
      setRemoteBaggage(Array.isArray(data.baggage) ? data.baggage : []);
      setRemoteMeals(Array.isArray(data.mealDynamic) ? data.mealDynamic : []);
    }).catch((error) => setSeatError(error.response?.data?.error || "Live seat map is unavailable; showing standard seat layout."));
  }, [effectiveBooking.flight?.resultIndex, effectiveBooking.flight?.traceId]);

  if (!effectiveBooking.flight) return <Navigate to="/flights" replace />;

  return (
    <div className="sb-app-bg">
      <Header />
      <Stepper steps={FLIGHT_STEPS} currentStep={2} />
      {seatError && <div className="sb-empty"><p>{seatError}</p></div>}
      <SeatSelection
        search={search}
        booking={effectiveBooking}
        contact={contact}
        insurance={insurance}
        promo={promo}
        travellerData={travellers}
        onBack={() => navigate("/review")}
        remoteSeats={remoteSeats}
        remoteBaggage={remoteBaggage}
        remoteMeals={remoteMeals}
        onContinue={(seatsOrObj, addons) => {
          if (seatsOrObj && typeof seatsOrObj === "object" && !Array.isArray(seatsOrObj)) {
            onSeats(seatsOrObj.seats || []);
            onAddons?.({ meals: seatsOrObj.meals || [], baggage: seatsOrObj.baggage || null });
          } else {
            onSeats(seatsOrObj || []);
            onAddons?.(addons || { meals: [], baggage: null });
          }
          navigate("/payment");
        }}
      />
    </div>
  );
}
