import { useNavigate } from "react-router-dom";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { PACKAGE_STEPS } from "../../shared/packageData";
import "./BookingSuccess.css";

const DOCS = [
  { icon: "bi-receipt", title: "Invoice" },
  { icon: "bi-ticket-perforated", title: "Hotel Voucher" },
  { icon: "bi-airplane", title: "Flight Ticket" },
  { icon: "bi-file-earmark-text", title: "Itinerary PDF" },
];

export default function BookingSuccess({ confirmation }) {
  const navigate = useNavigate();

  return (
    <>
      <Stepper steps={PACKAGE_STEPS} currentStep={4} variant="banded" />
      <div className="sb-wrap sb-success-hero">
        <div className="sb-success-check"><i className="bi bi-check-lg" /></div>
        <h1 style={{ fontSize: 30 }}>Booking Confirmed!</h1>
        <p className="sb-lead-dark" style={{ maxWidth: 440, margin: "0 auto" }}>Your Goa Beach Escape is booked. We've sent your confirmation to priya.sharma@example.com</p>
        <div className="sb-pill sb-booking-id">Booking ID: {confirmation?.bookingId || "WL-2026-88421"}</div>
      </div>

      <div className="sb-wrap" style={{ paddingBottom: 60 }}>
        <h2 style={{ fontSize: 20, textAlign: "center", marginBottom: 20 }}>Your Travel Documents</h2>
        <div className="sb-doc-grid">
          {DOCS.map((d) => (
            <div className="sb-doc-card" key={d.title}>
              <i className={`bi ${d.icon}`} />
              <h5>{d.title}</h5>
              <button className="sb-btn sb-btn-outline sb-btn-sm">Download</button>
            </div>
          ))}
        </div>

        <div className="sb-card sb-confirm-card">
          <h4><i className="bi bi-check-circle" /> Confirmation Sent Via</h4>
          <div className="sb-option-row"><div><h5><i className="bi bi-envelope" /> Email Confirmation</h5><p>priya.sharma@example.com</p></div><span className="sb-pill">Sent</span></div>
          <div className="sb-option-row"><div><h5><i className="bi bi-phone" /> SMS Confirmation</h5><p>+91 90000 00000</p></div><span className="sb-pill">Sent</span></div>
        </div>

        <div className="sb-success-actions">
          <button className="sb-btn sb-btn-outline sb-btn-lg">Manage Booking</button>
          <button className="sb-btn sb-btn-outline sb-btn-lg">View Booking</button>
          <button className="sb-btn sb-btn-primary sb-btn-lg" onClick={() => navigate("/")}>Back to Home</button>
        </div>
      </div>
    </>
  );
}
