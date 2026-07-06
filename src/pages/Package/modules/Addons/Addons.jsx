import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { addonItems, PACKAGE_STEPS } from "../../shared/packageData";
import "./Addons.css";

export default function Addons({ selectedAddons, setSelectedAddons }) {
  const navigate = useNavigate();
  const selected = selectedAddons || {};

  const toggle = (key) => setSelectedAddons({ ...selected, [key]: !selected[key] });

  return (
    <>
      <Stepper steps={PACKAGE_STEPS} currentStep={2} variant="banded" />
      <div className="sb-wrap sb-page-band">
        <span className="sb-pill">Step 5 of 8</span>
        <h1>A few finishing touches</h1>
        <p className="sb-lead-dark">Optional extras to make the trip smoother — skip anything you don't need.</p>
      </div>

      <div className="sb-wrap sb-flow-layout">
        <div className="sb-grid-3">
          {addonItems.map((it) => (
            <div className="sb-addon-card" key={it.key}>
              <div className="sb-addon-icon"><i className={`bi ${it.icon}`} /></div>
              <h4>{it.title}</h4>
              <p style={{ fontSize: 13, margin: 0 }}>{it.desc}</p>
              <div className="sb-addon-foot">
                <span style={it.disabled ? { color: "#6b7669" } : { fontWeight: 700, color: "var(--navy)" }}>{it.price}</span>
                <label className="sb-toggle">
                  <input type="checkbox" checked={!!selected[it.key]} disabled={it.disabled} onChange={() => toggle(it.key)} />
                  <span />
                </label>
              </div>
            </div>
          ))}
        </div>

        <div className="sb-card sb-summary-card">
          <h3 style={{ fontSize: 17 }}>Goa Beach Escape</h3>
          <p className="sb-pkg-meta">4N/5D · 2 Adults</p>
          <div className="sb-summary-row"><span>Package + Customization</span><span>₹39,398</span></div>
          <div className="sb-summary-row"><span>Adventure Activities</span><span>{selected.adventure ? "₹2,200" : "—"}</span></div>
          <div className="sb-summary-row sb-total"><span>Running Total</span><span>₹41,598</span></div>
          <button className="sb-btn sb-btn-primary sb-btn-block sb-btn-lg" onClick={() => navigate("/package/review")}>Continue</button>
        </div>
      </div>
    </>
  );
}
