import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { PACKAGE_STEPS } from "../../shared/packageData";
import "./ReviewBooking.css";

export default function ReviewBooking({ traveller, selectedAddons }) {
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState("");
  const addonTotal = selectedAddons?.adventure ? "₹2,200" : "₹0";

  return (
    <>
      <Stepper steps={PACKAGE_STEPS} currentStep={3} variant="banded" />
      <div className="sb-wrap sb-page-band">
        <span className="sb-pill">Step 6 of 8</span>
        <h1>Review your booking</h1>
        <p className="sb-lead-dark">Double-check everything below before you proceed to payment.</p>
      </div>

      <div className="sb-wrap sb-flow-layout">
        <div>
          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-suitcase2" /> Package Summary</h4>
            <p style={{ margin: 0 }}><strong>Goa Beach Escape</strong> · 4N/5D · Departs 12 Aug 2026 from Delhi</p>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-person" /> Traveller Details</h4>
            <div className="sb-option-row"><div><h5>{traveller?.fullName || "Priya Sharma"} (Lead)</h5><p>{traveller?.gender || "Female"} · ID: {traveller?.idType || "Aadhaar"} verified</p></div></div>
            <div className="sb-option-row"><div><h5>Arjun Sharma (Adult 2)</h5><p>Male · Aadhaar verified</p></div></div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-airplane-engines" /> Flight Summary</h4>
            <div className="sb-option-row"><div><h5>DEL → GOI</h5><p>IndiGo 6E-204 · 06:10 AM – 08:35 AM</p></div></div>
            <div className="sb-option-row"><div><h5>GOI → DEL</h5><p>IndiGo 6E-509 · 09:20 PM – 11:45 PM</p></div></div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-building" /> Hotel Summary</h4>
            <div className="sb-option-row"><div><h5>Sea Pearl Resort</h5><p>Deluxe Sea View Room · 4 nights · Breakfast included</p></div></div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-water" /> Activities</h4>
            <div className="sb-option-row"><div><h5>Parasailing & Jet-ski</h5></div><b>₹2,400</b></div>
            <div className="sb-option-row"><div><h5>Scuba Diving — Grande Island</h5></div><b>₹2,200</b></div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-plus-circle" /> Add-ons</h4>
            <div className="sb-option-row"><div><h5>Adventure Activities</h5></div><b>{addonTotal}</b></div>
          </div>

          <div className="sb-card">
            <h4><i className="bi bi-tag" /> Coupon Code</h4>
            <div className="sb-coupon-row">
              <input type="text" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Enter coupon code" />
              <button className="sb-btn sb-btn-outline">Apply</button>
            </div>
          </div>
        </div>

        <div className="sb-card sb-summary-card">
          <h4><i className="bi bi-currency-rupee" /> Price Breakup</h4>
          <div className="sb-summary-row"><span>Base Fare (2 Adults)</span><span>₹32,998</span></div>
          <div className="sb-summary-row"><span>Taxes & Fees</span><span>₹4,000</span></div>
          <div className="sb-summary-row"><span>Visa</span><span>N/A</span></div>
          <div className="sb-summary-row"><span>Insurance</span><span>Not added</span></div>
          <div className="sb-summary-row"><span>Activities & Add-ons</span><span>₹4,400</span></div>
          <div className="sb-summary-row"><span>Convenience Fee</span><span>₹199</span></div>
          <div className="sb-summary-row sb-total"><span>Total Amount</span><span>₹41,597</span></div>
          <button className="sb-btn sb-btn-primary sb-btn-block sb-btn-lg" onClick={() => navigate("/package/payment")}>Proceed to Payment</button>
        </div>
      </div>
    </>
  );
}
