import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { defaultTraveller, defaultContact, defaultGst, defaultEmergencyContact, PACKAGE_STEPS } from "../../shared/packageData";
import "./TravellerDetails.css";

const TABS = ["Lead Traveller", "Adult 1", "Adult 2", "Child", "Infant"];

export default function TravellerDetails({ traveller, setTraveller, contact, setContact, gst, setGst, emergencyContact, setEmergencyContact }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const t = traveller || defaultTraveller;
  const c = contact || defaultContact;
  const g = gst || defaultGst;
  const e = emergencyContact || defaultEmergencyContact;

  return (
    <>
      <Stepper steps={PACKAGE_STEPS} currentStep={2} variant="banded" />
      <div className="sb-wrap sb-page-band">
        <span className="sb-pill">Step 4 of 8</span>
        <h1>Who's travelling?</h1>
        <p className="sb-lead-dark">Enter details exactly as they appear on government ID — this is used for flight and hotel bookings.</p>
      </div>

      <div className="sb-wrap sb-flow-layout">
        <div>
          <div className="sb-traveller-tabs">
            {TABS.map((tb) => (
              <div key={tb} className={`sb-traveller-tab ${activeTab === tb ? "sb-active" : ""}`} onClick={() => setActiveTab(tb)}>{tb}</div>
            ))}
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-person" /> {activeTab}</h4>
            <div className="sb-form-grid">
              <div className="sb-field-block"><label>Full Name</label><input type="text" value={t.fullName} onChange={(e) => setTraveller({ ...t, fullName: e.target.value })} placeholder="As per ID proof" /></div>
              <div className="sb-field-block"><label>Date of Birth</label><input type="date" value={t.dob} onChange={(e) => setTraveller({ ...t, dob: e.target.value })} /></div>
              <div className="sb-field-block"><label>Gender</label><select value={t.gender} onChange={(e) => setTraveller({ ...t, gender: e.target.value })}><option>Female</option><option>Male</option><option>Other</option></select></div>
              <div className="sb-field-block"><label>ID Type</label><select value={t.idType} onChange={(e) => setTraveller({ ...t, idType: e.target.value })}><option>Aadhaar</option><option>Passport</option><option>Driving Licence</option></select></div>
              <div className="sb-field-block sb-full"><label>ID Number</label><input type="text" value={t.idNumber} onChange={(e) => setTraveller({ ...t, idNumber: e.target.value })} placeholder="XXXX-XXXX-XXXX" /></div>
            </div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-telephone" /> Contact Information</h4>
            <div className="sb-form-grid">
              <div className="sb-country-phone-row">
                <div className="sb-field-block sb-country-code"><label>Country Code</label><select value={c.countryCode} onChange={(e) => setContact({ ...c, countryCode: e.target.value })}><option value="+91">+91</option><option value="+1">+1</option><option value="+44">+44</option><option value="+61">+61</option><option value="+65">+65</option><option value="+60">+60</option><option value="+66">+66</option><option value="+84">+84</option><option value="+33">+33</option></select></div>
                <div className="sb-field-block sb-phone-number"><label>Mobile Number</label><input type="tel" value={c.mobile} onChange={(e) => setContact({ ...c, mobile: e.target.value })} placeholder="90000 00000" /></div>
              </div>
              <div className="sb-field-block"><label>Email Address</label><input type="email" value={c.email} onChange={(e) => setContact({ ...c, email: e.target.value })} placeholder="you@example.com" /></div>
            </div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-receipt" /> GST Details <span className="sb-optional-tag">(optional, for business travel)</span></h4>
            <div className="sb-form-grid">
              <div className="sb-field-block"><label>Company Name</label><input type="text" value={g.company} onChange={(e) => setGst({ ...g, company: e.target.value })} placeholder="Company Pvt. Ltd." /></div>
              <div className="sb-field-block"><label>GSTIN</label><input type="text" value={g.gstin} onChange={(e) => setGst({ ...g, gstin: e.target.value })} placeholder="22AAAAA0000A1Z5" /></div>
            </div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-pencil" /> Special Request</h4>
            <div className="sb-field-block sb-full"><label>Anything we should know?</label><textarea rows="3" placeholder="Anniversary decoration, dietary preferences, accessibility needs..." /></div>
          </div>

          <div className="sb-card">
            <h4><i className="bi bi-exclamation-triangle" /> Emergency Contact</h4>
            <div className="sb-form-grid">
              <div className="sb-field-block"><label>Contact Name</label><input type="text" value={e.name} onChange={(ev) => setEmergencyContact({ ...e, name: ev.target.value })} placeholder="Full name" /></div>
              <div className="sb-field-block"><label>Relationship</label><input type="text" value={e.relation} onChange={(ev) => setEmergencyContact({ ...e, relation: ev.target.value })} placeholder="e.g. Parent, Spouse" /></div>
              <div className="sb-country-phone-row">
                <div className="sb-field-block sb-country-code"><label>Country Code</label><select value={e.countryCode} onChange={(ev) => setEmergencyContact({ ...e, countryCode: ev.target.value })}><option value="+91">+91</option><option value="+1">+1</option><option value="+44">+44</option><option value="+61">+61</option><option value="+65">+65</option><option value="+60">+60</option><option value="+66">+66</option><option value="+84">+84</option><option value="+33">+33</option></select></div>
                <div className="sb-field-block sb-phone-number"><label>Contact Number</label><input type="tel" value={e.phone} onChange={(ev) => setEmergencyContact({ ...e, phone: ev.target.value })} placeholder="90000 00000" /></div>
              </div>
            </div>
          </div>
        </div>

        <div className="sb-card sb-summary-card">
          <h3 style={{ fontSize: 17 }}>Goa Beach Escape</h3>
          <p className="sb-pkg-meta">4N/5D · 2 Adults · Aug 2026</p>
          <div className="sb-summary-row"><span>Package total</span><span>₹39,398</span></div>
          <div className="sb-summary-row"><span>Travellers added</span><span>{t.fullName ? "1" : "0"} / 2</span></div>
          <div className="sb-summary-row sb-total"><span>Running Total</span><span>₹39,398</span></div>
          <button className="sb-btn sb-btn-primary sb-btn-block sb-btn-lg" onClick={() => navigate("/package/addons")}>Continue</button>
        </div>
      </div>
    </>
  );
}
