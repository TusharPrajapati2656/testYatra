import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import Stepper from "../../../../components/common/Stepper/Stepper";
import {
  CAB_STEPS,
  getCabFareBreakup,
  money,
  paymentMethods,
} from "../../shared/cabData";
import "../CabSearchBar/CabSearchBar.css";

export default function CabPayment({ cabBooking, promo, onConfirm }) {
  const navigate = useNavigate();
  const [method, setMethod] = useState("upi");
  const [agree, setAgree] = useState(true);
  const fare = cabBooking?.fare || getCabFareBreakup(cabBooking?.cab);
  const payable = fare.total - (promo ? 100 : 0);

  const payNow = () => {
    onConfirm?.({
      bookingId: `CAB-${Date.now().toString().slice(-6)}`,
      method,
      amount: payable,
    });
    navigate("/cab/success");
  };

  return (
    <>
      <Header />
      <Stepper steps={CAB_STEPS} currentStep={3} variant="banded" />
      <div className="sb-wrap sb-page-band">
        <span className="sb-pill">Payment</span>
        <h1>Complete cab payment</h1>
        <p className="sb-lead-dark">Choose a payment method to confirm your cab booking.</p>
      </div>

      <div className="sb-wrap sb-flow-layout">
        <div className="sb-card">
          <h4><i className="bi bi-credit-card" /> Payment method</h4>
          <div className="sb-pay-methods">
            {paymentMethods.map((payment) => (
              <button
                type="button"
                key={payment.key}
                className={`sb-pay-method ${method === payment.key ? "sb-active" : ""}`}
                onClick={() => setMethod(payment.key)}
              >
                <i className={`bi ${payment.icon}`} />
                {payment.label}
              </button>
            ))}
          </div>

          {method === "upi" && (
            <div className="sb-form-grid">
              <div className="sb-field-block sb-full">
                <label>UPI ID</label>
                <input placeholder="yourname@upi" />
              </div>
            </div>
          )}

          <div className="sb-tnc-row">
            <input
              type="checkbox"
              id="cab-tnc"
              checked={agree}
              onChange={() => setAgree((value) => !value)}
            />
            <label htmlFor="cab-tnc">I agree to cab booking terms and cancellation policy.</label>
          </div>

          <button className="sb-btn sb-btn-primary sb-btn-block sb-btn-lg" disabled={!agree} onClick={payNow}>
            Pay Now - {money(payable)}
          </button>
        </div>

        <aside className="sb-card sb-summary-card">
          <h4>Amount payable</h4>
          <div className="sb-summary-row"><span>Cab fare</span><span>{money(fare.base)}</span></div>
          <div className="sb-summary-row"><span>Taxes & fee</span><span>{money(fare.taxes + fare.convenience)}</span></div>
          <div className="sb-summary-row"><span>Promo</span><span>{promo ? "-INR 100" : "INR 0"}</span></div>
          <div className="sb-summary-row sb-total"><span>Total</span><span>{money(payable)}</span></div>
        </aside>
      </div>
    </>
  );
}
