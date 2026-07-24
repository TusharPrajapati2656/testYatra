import { Navigate, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../../services/api";
import SeatSelection from "../../../pages/AeroPage/page/SeatSelection/SeatSelect";
import { flights, FLIGHT_STEPS } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import "./SeatPage.css";

export default function SeatPage({ search, booking, travellers, contact, promo, onSeats, onAddons }) {
  const navigate = useNavigate();
  const [remoteSeats, setRemoteSeats] = useState(null);
  const [seatError, setSeatError] = useState("");
  useEffect(() => {
    if (!booking.flight?.resultIndex) return;
    api.post("/api/flights/ssr", {
      resultIndex: booking.flight.resultIndex,
      traceId: booking.flight.traceId,
    }).then(({ data }) => {
      const seats = (data.segments || []).flatMap((segment) => segment.seats || []).map((seat) => ({
        id: seat.code,
        row: seat.row,
        price: seat.price || 0,
        occupied: !seat.available,
        selected: false,
        passengerId: null,
        category: seat.category,
        raw: seat.raw,
      }));
      if (seats.length) setRemoteSeats(seats);
    }).catch((error) => setSeatError(error.response?.data?.error || "Live seat map is unavailable; showing standard seat layout."));
  }, [booking.flight?.resultIndex, booking.flight?.traceId]);
  if (!booking.flight) return <Navigate to="/flights" replace />;
  return (
    <div className="sb-app-bg">
      <Header />
      <Stepper steps={FLIGHT_STEPS} currentStep={2} />
      {seatError && <div className="sb-empty"><p>{seatError}</p></div>}
      <SeatSelection
        search={search}
        booking={booking}
        contact={contact}
        promo={promo}
        travellerData={travellers}
        onBack={() => navigate("/review")}
        remoteSeats={remoteSeats}
        onContinue={({ seats, meals, baggage }) => {
          onSeats(seats);
          onAddons?.({ meals, baggage });
          navigate("/payment");
        }}
      />
    </div>
  );
}
