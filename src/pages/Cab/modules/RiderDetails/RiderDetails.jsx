import { useNavigate } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { CAB_STEPS, defaultRider, money } from "../../shared/cabData";
import "../CabSearchBar/CabSearchBar.css";

export default function RiderDetails({ cabBooking, rider, setRider }) {
  const navigate = useNavigate();
  const currentRider = rider || defaultRider;
  const cab = cabBooking?.cab;

  const update = (key, value) =>
    setRider?.((current) => ({ ...current, [key]: value }));

  return (
    <>
      <Header />
      <Stepper steps={CAB_STEPS} currentStep={2} variant="banded" />
      <div className="sb-wrap sb-page-band">
        <span className="sb-pill">Cab booking</span>
        <h1>Rider details</h1>
        <p className="sb-lead-dark">Add rider contact details and pickup instructions.</p>
      </div>

      <div className="sb-wrap sb-flow-layout">
        <div className="sb-card">
          <h4><i className="bi bi-person" /> Contact details</h4>
          <div className="sb-form-grid">
            <div className="sb-field-block sb-full">
              <label>Rider name</label>
              <input
                value={currentRider.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Enter full name"
              />
            </div>
            <div className="sb-field-block">
              <label>Phone</label>
              <input
                value={currentRider.phone}
                onChange={(event) => update("phone", event.target.value)}
                placeholder="+91 90000 00000"
              />
            </div>
            <div className="sb-field-block">
              <label>Email</label>
              <input
                value={currentRider.email}
                onChange={(event) => update("email", event.target.value)}
                placeholder="name@example.com"
              />
            </div>
            <div className="sb-field-block sb-full">
              <label>Pickup instructions optional</label>
              <textarea
                rows="4"
                value={currentRider.instructions}
                onChange={(event) => update("instructions", event.target.value)}
                placeholder="Gate number, landmark, luggage count..."
              />
            </div>
          </div>
          <button
            className="sb-btn sb-btn-primary sb-btn-lg"
            style={{ marginTop: 18 }}
            onClick={() => navigate("/cab/review")}
          >
            Continue to Review
          </button>
        </div>

        <aside className="sb-card sb-summary-card">
          <h4><i className="bi bi-car-front" /> Selected cab</h4>
          <p><strong>{cab?.type || "Sedan"}</strong> - {cab?.model || "Dzire or similar"}</p>
          <div className="sb-summary-row"><span>Fare</span><span>{money(cab?.fare || 1199)}</span></div>
          <div className="sb-summary-row"><span>ETA</span><span>{cab?.eta || "9 min"}</span></div>
        </aside>
      </div>
    </>
  );
}
