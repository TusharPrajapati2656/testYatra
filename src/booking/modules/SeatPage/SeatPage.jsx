import { Navigate, useNavigate } from "react-router-dom";
import SeatSelection from "../../../pages/AeroPage/page/SeatSelection/SeatSelect";
import { flights, FLIGHT_STEPS } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import "./SeatPage.css";

export default function SeatPage({ search, booking, travellers, contact, insurance, promo, onSeats, onAddons }) {
  const navigate = useNavigate();
  if (!booking.flight) return <Navigate to="/flights" replace />;
  return (
    <div className="sb-app-bg">
      <Header />
      <Stepper steps={FLIGHT_STEPS} currentStep={2} />
      <SeatSelection
        search={search}
        booking={booking}
        contact={contact}
        insurance={insurance}
        promo={promo}
        travellerData={travellers}
        onBack={() => navigate("/review")}
        onContinue={(seats, addons) => {
          onSeats(seats);
          onAddons?.(addons);
          navigate("/payment");
        }}
      />
    </div>
  );
}
