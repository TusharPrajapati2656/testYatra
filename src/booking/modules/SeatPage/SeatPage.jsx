import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import SeatSelection from "../../../pages/AeroPage/page/SeatSelection/SeatSelect";
import { FLIGHT_STEPS } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import "./SeatPage.css";

const emptyLeg = () => ({ seats: [], meals: [], baggage: null });

export default function SeatPage({ search, booking, travellers, contact, insurance, promo, onComplete }) {
  const navigate = useNavigate();
  // Round trip: seats/meals/baggage are collected once per leg on this same
  // page — outbound first, then the return leg's flight/fare are swapped in
  // and the whole flow runs again before handing off to Payment.
  const [activeLeg, setActiveLeg] = useState("outbound");
  const [outboundResult, setOutboundResult] = useState(null);

  if (!booking.flight) return <Navigate to="/flights" replace />;

  const isRoundTrip = !!booking.returnFlight;
  const activeFlight = activeLeg === "outbound" ? booking.flight : booking.returnFlight;
  const activeFare = activeLeg === "outbound" ? booking.fare : booking.returnFare;

  return (
    <div className="sb-app-bg">
      <Header />
      <Stepper steps={FLIGHT_STEPS} currentStep={2} />
      <SeatSelection
        // Forces a clean remount on a leg switch — a fresh SSR fetch and
        // seat/meal/baggage state instead of relying on props swapping under
        // an already-mounted component.
        key={activeFlight.id}
        search={search}
        booking={booking}
        flight={activeFlight}
        fare={activeFare}
        legLabel={isRoundTrip ? (activeLeg === "outbound" ? "Departure" : "Return") : undefined}
        contact={contact}
        insurance={insurance}
        promo={promo}
        travellerData={travellers}
        onBack={() => {
          if (isRoundTrip && activeLeg === "return") {
            setActiveLeg("outbound");
          } else {
            navigate("/review");
          }
        }}
        onContinue={(seats, addons) => {
          const legResult = {
            seats,
            meals: addons?.meals || [],
            baggage: addons?.baggage || null,
          };

          if (isRoundTrip && activeLeg === "outbound") {
            setOutboundResult(legResult);
            setActiveLeg("return");
            return;
          }

          onComplete({
            outbound: isRoundTrip ? outboundResult : legResult,
            return: isRoundTrip ? legResult : emptyLeg(),
          });
          navigate("/payment");
        }}
      />
    </div>
  );
}
