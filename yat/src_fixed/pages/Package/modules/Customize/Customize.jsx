import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { defaultCustomize, PACKAGE_STEPS } from "../../shared/packageData";
import "./Customize.css";

export default function Customize({ customize, setCustomize }) {
  const navigate = useNavigate();
  const c = customize || defaultCustomize;

  const toggleActivity = (key) =>
    setCustomize({ ...c, activities: { ...c.activities, [key]: !c.activities[key] } });
  const toggleTransfer = (key) =>
    setCustomize({ ...c, transfers: { ...c.transfers, [key]: !c.transfers[key] } });

  return (
    <>
      <Stepper steps={PACKAGE_STEPS} currentStep={2} variant="banded" />
      <div className="sb-wrap sb-page-band">
        <span className="sb-pill">Step 3 of 8</span>
        <h1>Make it yours</h1>
        <p className="sb-lead-dark">Tweak hotels, rooms and activities — your total updates instantly on the right.</p>
      </div>

      <div className="sb-wrap sb-flow-layout">
        <div>
          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-building" /> Change Hotel</h4>
            <div className="sb-option-row"><div><h5>{c.hotel} (Selected)</h5><p>Beachfront · Free cancellation</p></div><b>Included</b></div>
            <div className="sb-option-row"><div><h5>Ocean Breeze Suites</h5><p>4★ · 200m from beach</p></div><b>+ ₹1,200/night</b></div>
            <div className="sb-option-row"><div><h5>Palm Grove Heritage</h5><p>3★ · Garden view · Budget friendly</p></div><b>− ₹800/night</b></div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-door-open" /> Upgrade Room</h4>
            <div className="sb-option-row"><div><h5>Deluxe Sea View (Selected)</h5><p>28 sqm · King bed</p></div><b>Included</b></div>
            <div className="sb-option-row"><div><h5>Premium Suite with Balcony</h5><p>38 sqm · Private balcony</p></div><b>+ ₹2,500/night</b></div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-water" /> Add / Remove Activities</h4>
            <div className="sb-option-row">
              <div><h5>Parasailing & Jet-ski</h5><p>Approx. 2 hours, includes instructor</p></div>
              <label className="sb-toggle"><input type="checkbox" checked={c.activities.parasail} onChange={() => toggleActivity("parasail")} /><span /></label>
            </div>
            <div className="sb-option-row">
              <div><h5>Dudhsagar Falls Day Trip</h5><p>Full day, lunch included</p></div>
              <label className="sb-toggle"><input type="checkbox" checked={c.activities.dudhsagar} onChange={() => toggleActivity("dudhsagar")} /><span /></label>
            </div>
            <div className="sb-option-row">
              <div><h5>Sunset Cruise</h5><p>3-hour boat cruise with dinner</p></div>
              <label className="sb-toggle"><input type="checkbox" checked={c.activities.cruise} onChange={() => toggleActivity("cruise")} /><span /></label>
            </div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-truck" /> Transfers & Pickup</h4>
            <div className="sb-option-row">
              <div><h5>Add Transfers</h5><p>Private AC vehicle for local sightseeing</p></div>
              <label className="sb-toggle"><input type="checkbox" checked={c.transfers.transfer} onChange={() => toggleTransfer("transfer")} /><span /></label>
            </div>
            <div className="sb-option-row">
              <div><h5>Airport Pickup</h5><p>Meet & greet on arrival</p></div>
              <label className="sb-toggle"><input type="checkbox" checked={c.transfers.pickup} onChange={() => toggleTransfer("pickup")} /><span /></label>
            </div>
          </div>

          <div className="sb-card">
            <h4><i className="bi bi-plus-circle" /> More Options</h4>
            <div className="sb-option-row"><div><h5>Visa Service</h5><p>Not required for domestic travel</p></div><b style={{ color: "#6b7669" }}>N/A</b></div>
            <div className="sb-option-row">
              <div><h5>Travel Insurance</h5><p>Covers trip delay, medical & baggage loss</p></div>
              <label className="sb-toggle"><input type="checkbox" checked={c.insurance} onChange={() => setCustomize({ ...c, insurance: !c.insurance })} /><span /></label>
            </div>
            <div className="sb-option-row">
              <div><h5>Meal Upgrade — Breakfast + Dinner</h5><p>Daily set-menu dinner at hotel</p></div>
              <label className="sb-toggle"><input type="checkbox" checked={c.mealUpgrade} onChange={() => setCustomize({ ...c, mealUpgrade: !c.mealUpgrade })} /><span /></label>
            </div>
            <div className="sb-option-row">
              <div><h5>Add Extra Nights</h5><p>Extend your stay at the same hotel</p></div>
              <div className="sb-qty">
                <button onClick={() => setCustomize({ ...c, extraNights: Math.max(0, c.extraNights - 1) })}>−</button>
                <span>{c.extraNights}</span>
                <button onClick={() => setCustomize({ ...c, extraNights: c.extraNights + 1 })}>+</button>
              </div>
            </div>
            <div className="sb-option-row"><div><h5>Select Flight</h5><p>DEL–GOI, IndiGo, 06:10 AM</p></div><button className="sb-btn sb-btn-outline sb-btn-sm">Change</button></div>
          </div>
        </div>

        <div className="sb-card sb-summary-card">
          <h3 style={{ fontSize: 17 }}>Your Trip So Far</h3>
          <p className="sb-pkg-meta">Goa Beach Escape · 4N/5D · 2 Adults</p>
          <div className="sb-summary-row"><span>Base package</span><span>₹36,998</span></div>
          <div className="sb-summary-row"><span>Parasailing & Jet-ski</span><span>{c.activities.parasail ? "₹2,400" : "—"}</span></div>
          <div className="sb-summary-row"><span>Transfers & Pickup</span><span>{c.transfers.transfer || c.transfers.pickup ? "Included" : "—"}</span></div>
          <div className="sb-summary-row sb-total"><span>Running Total</span><span>₹39,398</span></div>
          <button className="sb-btn sb-btn-primary sb-btn-block sb-btn-lg" onClick={() => navigate("/package/traveller-details")}>Continue</button>
        </div>
      </div>
    </>
  );
}
