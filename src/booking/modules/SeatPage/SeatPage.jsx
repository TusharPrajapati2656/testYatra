import { Navigate, useNavigate } from "react-router-dom";
import SeatSelection from "../../../pages/AeroPage/page/SeatSelection/SeatSelect";
import { flights, FLIGHT_STEPS } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import "./SeatPage.css";

export default function SeatPage({ search, booking, travellers, contact, promo, onSeats }) {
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
        promo={promo}
        travellerData={travellers}
        onBack={() => navigate("/review")}
        onContinue={(seats) => {
          onSeats(seats);
          navigate("/payment");
        }}
      />
    </div>
  );
}
