import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { paymentMethods, PACKAGE_STEPS } from "../../shared/packageData";
import "./Payment.css";

export default function Payment({ onConfirm }) {
  const navigate = useNavigate();
  const [method, setMethod] = useState("upi");
  const [agree, setAgree] = useState(true);

  const payNow = () => {
    onConfirm?.({ bookingId: "WL-2026-88421", method });
    navigate("/package/success");
  };

  return (
    <>
      <Stepper steps={PACKAGE_STEPS} currentStep={3} variant="banded" />
      <div className="sb-wrap sb-page-band">
        <span className="sb-pill">Step 7 of 8</span>
        <h1>Complete your payment</h1>
        <p className="sb-lead-dark">Your booking is held for the next 10 minutes while you pay.</p>
      </div>

      <div className="sb-wrap sb-flow-layout">
        <div className="sb-card">
          <h4><i className="bi bi-currency-rupee" /> Choose Payment Method</h4>
          <div className="sb-pay-methods">
            {paymentMethods.map((m) => (
              <div key={m.key} className={`sb-pay-method ${method === m.key ? "sb-active" : ""}`} onClick={() => setMethod(m.key)}>
                <i className={`bi ${m.icon}`} />
                {m.label}
              </div>
            ))}
          </div>

          {method === "upi" && (
            <div className="sb-form-grid">
              <div className="sb-field-block sb-full"><label>UPI ID</label><input type="text" placeholder="yourname@upi" /></div>
            </div>
          )}

          <div className="sb-tnc-row">
            <input type="checkbox" id="tnc" checked={agree} onChange={() => setAgree((a) => !a)} />
            <label htmlFor="tnc">I agree to the Terms & Conditions and Cancellation Policy of Wanderlust Holidays.</label>
          </div>

          <button className="sb-btn sb-btn-primary sb-btn-block sb-btn-lg" disabled={!agree} onClick={payNow}>Pay Now — ₹41,597</button>
          <p className="sb-secure-note"><i className="bi bi-shield-lock" /> 256-bit encrypted & PCI-DSS compliant</p>
        </div>

        <div className="sb-card sb-summary-card">
          <h3 style={{ fontSize: 17 }}>Order Summary</h3>
          <p className="sb-pkg-meta">Goa Beach Escape · 2 Adults</p>
          <div className="sb-summary-row"><span>Package + Add-ons</span><span>₹41,398</span></div>
          <div className="sb-summary-row"><span>Convenience Fee</span><span>₹199</span></div>
          <div className="sb-summary-row sb-total"><span>Amount Payable</span><span>₹41,597</span></div>
        </div>
      </div>
    </>
  );
}
