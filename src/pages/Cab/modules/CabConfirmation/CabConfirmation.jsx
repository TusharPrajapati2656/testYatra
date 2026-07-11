import { useNavigate } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { CAB_STEPS, defaultCabSearch, money } from "../../shared/cabData";
import "../CabSearchBar/CabSearchBar.css";

export default function CabConfirmation({ cabSearch, cabBooking, rider, confirmation }) {
  const navigate = useNavigate();
  const search = cabSearch || defaultCabSearch;
  const cab = cabBooking?.cab;

  return (
    <>
      <Header />
      <Stepper steps={CAB_STEPS} currentStep={4} variant="banded" />
      <div className="sb-wrap sb-success-hero">
        <div className="sb-success-check"><i className="bi bi-check-lg" /></div>
        <h1>Cab Booking Confirmed!</h1>
        <p className="sb-lead-dark" style={{ margin: "0 auto", maxWidth: 520 }}>
          Driver will be assigned closer to pickup. Confirmation has been sent to {rider?.email || "your email"}.
        </p>
        <div className="sb-pill sb-booking-id">
          Booking ID: {confirmation?.bookingId || "CAB-908421"}
        </div>
      </div>

      <div className="sb-wrap" style={{ paddingBottom: 60 }}>
        <div className="sb-card sb-confirm-card">
          <h4><i className="bi bi-car-front" /> Trip details</h4>
          <div className="sb-option-row">
            <div>
              <h5>{search.pickup} to {search.drop}</h5>
              <p>{search.pickupDate} at {search.pickupTime}</p>
            </div>
            <span className="sb-pill">{cab?.type || "Sedan"}</span>
          </div>
          <div className="sb-option-row">
            <div>
              <h5>{rider?.name || "Guest Rider"}</h5>
              <p>{rider?.phone || "+91 90000 00000"}</p>
            </div>
            <b>{money(confirmation?.amount || cabBooking?.fare?.total || 1392)}</b>
          </div>
        </div>

        <div className="cab-success-actions">
          <button className="sb-btn sb-btn-outline sb-btn-lg">Manage Booking</button>
          <button className="sb-btn sb-btn-outline sb-btn-lg">Download Voucher</button>
          <button className="sb-btn sb-btn-primary sb-btn-lg" onClick={() => navigate("/")}>
            Back to Home
          </button>
        </div>
      </div>
    </>
  );
}
