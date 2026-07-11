import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import Stepper from "../../../../components/common/Stepper/Stepper";
import {
  CAB_STEPS,
  defaultCabSearch,
  getCabFareBreakup,
  money,
} from "../../shared/cabData";
import "../CabSearchBar/CabSearchBar.css";

export default function CabReview({ cabSearch, cabBooking, rider, promo, setPromo }) {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const cab = cabBooking?.cab;
  const search = cabSearch || defaultCabSearch;
  const fare = cabBooking?.fare || getCabFareBreakup(cab);

  return (
    <>
      <Header />
      <Stepper steps={CAB_STEPS} currentStep={2} variant="banded" />
      <div className="sb-wrap sb-page-band">
        <span className="sb-pill">Review</span>
        <h1>Review cab booking</h1>
        <p className="sb-lead-dark">Check the route, rider details and fare before payment.</p>
      </div>

      <div className="sb-wrap sb-flow-layout">
        <div>
          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-geo-alt" /> Trip summary</h4>
            <div className="sb-option-row">
              <div>
                <h5>{search.pickup} to {search.drop}</h5>
                <p>{search.tripType.replace("-", " ")} - {search.pickupDate} at {search.pickupTime}</p>
              </div>
            </div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-car-front" /> Cab summary</h4>
            <div className="sb-option-row">
              <div>
                <h5>{cab?.type || "Sedan"} - {cab?.model || "Dzire or similar"}</h5>
                <p>{cab?.seats || 4} seats - {cab?.ac !== false ? "AC" : "Non-AC"} - ETA {cab?.eta || "9 min"}</p>
              </div>
              <b>{money(cab?.fare || 1199)}</b>
            </div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-person" /> Rider</h4>
            <div className="sb-option-row">
              <div>
                <h5>{rider?.name || "Guest Rider"}</h5>
                <p>{rider?.phone || "+91 90000 00000"} - {rider?.email || "guest@example.com"}</p>
                {rider?.instructions && <p>{rider.instructions}</p>}
              </div>
            </div>
          </div>

          <div className="sb-card">
            <h4><i className="bi bi-tag" /> Promo code</h4>
            <div className="cab-coupon-row">
              <input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="Enter promo code"
              />
              <button className="sb-btn sb-btn-outline" onClick={() => setPromo?.(Boolean(code.trim()))}>
                Apply
              </button>
            </div>
          </div>
        </div>

        <aside className="sb-card sb-summary-card">
          <h4><i className="bi bi-receipt" /> Price summary</h4>
          <div className="sb-summary-row"><span>Base fare</span><span>{money(fare.base)}</span></div>
          <div className="sb-summary-row"><span>Taxes</span><span>{money(fare.taxes)}</span></div>
          <div className="sb-summary-row"><span>Promo discount</span><span>{promo ? "-INR 100" : "INR 0"}</span></div>
          <div className="sb-summary-row"><span>Convenience fee</span><span>{money(fare.convenience)}</span></div>
          <div className="sb-summary-row sb-total"><span>Total</span><span>{money(fare.total - (promo ? 100 : 0))}</span></div>
          <button className="sb-btn sb-btn-primary sb-btn-block sb-btn-lg" onClick={() => navigate("/cab/payment")}>
            Proceed to Payment
          </button>
        </aside>
      </div>
    </>
  );
}
