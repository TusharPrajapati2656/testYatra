import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { defaultTraveller, defaultContact, defaultGst, defaultEmergencyContact, PACKAGE_STEPS } from "../../shared/packageData";
import { useCountries } from "../../../../hooks/useCountries";
import "./TravellerDetails.css";

const TABS = ["Lead Traveller", "Adult 1", "Adult 2", "Child", "Infant"];

export default function TravellerDetails({ traveller, setTraveller, contact, setContact, gst, setGst, emergencyContact, setEmergencyContact }) {
  const navigate = useNavigate();
  const { countries } = useCountries();
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [error, setError] = useState("");
  const t = traveller || defaultTraveller;
  const c = contact || defaultContact;
  const g = gst || defaultGst;
  const e = emergencyContact || defaultEmergencyContact;

  const handleContinue = () => {
    if (!t.fullName?.trim() || !t.dob || !t.idNumber?.trim()) {
      setError("Please fill in the lead traveller's full name, date of birth, and ID number before continuing.");
      return;
    }
    if (!c.mobile?.trim() || !c.email?.trim()) {
      setError("Please provide a contact mobile number and email address before continuing.");
      return;
    }
    setError("");
    navigate("/package/addons");
  };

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
              <div className="sb-field-block"><label>Full Name</label><input type="text" value={t.fullName || ""} onChange={(e) => setTraveller({ ...t, fullName: e.target.value })} placeholder="As per ID proof" /></div>
              <div className="sb-field-block"><label>Date of Birth</label><input type="date" value={t.dob || ""} onChange={(e) => setTraveller({ ...t, dob: e.target.value })} /></div>
              <div className="sb-field-block"><label>Gender</label><select value={t.gender || ""} onChange={(e) => setTraveller({ ...t, gender: e.target.value })}><option value="Female">Female</option><option value="Male">Male</option><option value="Other">Other</option></select></div>
              <div className="sb-field-block"><label>Nationality</label><select value={t.nationality || "India"} onChange={(e) => setTraveller({ ...t, nationality: e.target.value })}>{countries.map((cnt) => <option key={cnt.cca2} value={cnt.name}>{cnt.flag ? `${cnt.flag} ` : ""}{cnt.name}</option>)}</select></div>
              <div className="sb-field-block"><label>ID Type</label><select value={t.idType || ""} onChange={(e) => setTraveller({ ...t, idType: e.target.value })}><option value="Aadhaar">Aadhaar</option><option value="Passport">Passport</option><option value="Driving Licence">Driving Licence</option></select></div>
              <div className="sb-field-block sb-full"><label>ID Number</label><input type="text" value={t.idNumber || ""} onChange={(e) => setTraveller({ ...t, idNumber: e.target.value })} placeholder="XXXX-XXXX-XXXX" /></div>
            </div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-telephone" /> Contact Information</h4>
            <div className="sb-form-grid">
              <div className="sb-field-block">
                <label>Mobile Country Code &amp; Number</label>
                <div style={{ display: "flex", gap: 8 }}>
                  <select value={c.countryCode || "+91"} onChange={(e) => setContact({ ...c, countryCode: e.target.value })} style={{ width: "110px", padding: "8px", borderRadius: "6px", border: "1px solid #ced4da" }}>
                    {countries.map((cnt) => (
                      <option key={cnt.cca2 + (cnt.dialCode || "")} value={cnt.dialCode || "+91"}>
                        {cnt.flag ? `${cnt.flag} ` : ""}{cnt.dialCode}
                      </option>
                    ))}
                  </select>
                  <input type="tel" value={c.mobile || ""} onChange={(e) => setContact({ ...c, mobile: e.target.value })} placeholder="90000 00000" style={{ flex: 1 }} />
                </div>
              </div>
              <div className="sb-field-block"><label>Email Address</label><input type="email" value={c.email || ""} onChange={(e) => setContact({ ...c, email: e.target.value })} placeholder="you@example.com" /></div>
            </div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-receipt" /> GST Details <span className="sb-optional-tag">(optional, for business travel)</span></h4>
            <div className="sb-form-grid">
              <div className="sb-field-block"><label>Company Name</label><input type="text" value={g.company || ""} onChange={(e) => setGst({ ...g, company: e.target.value })} placeholder="Company Pvt. Ltd." /></div>
              <div className="sb-field-block"><label>GSTIN</label><input type="text" value={g.gstin || ""} onChange={(e) => setGst({ ...g, gstin: e.target.value })} placeholder="22AAAAA0000A1Z5" /></div>
            </div>
          </div>

          <div className="sb-card" style={{ marginBottom: 18 }}>
            <h4><i className="bi bi-pencil" /> Special Request</h4>
            <div className="sb-field-block sb-full"><label>Anything we should know?</label><textarea rows="3" placeholder="Anniversary decoration, dietary preferences, accessibility needs..." /></div>
          </div>

          <div className="sb-card">
            <h4><i className="bi bi-exclamation-triangle" /> Emergency Contact</h4>
            <div className="sb-form-grid">
              <div className="sb-field-block"><label>Contact Name</label><input type="text" value={e.name || ""} onChange={(ev) => setEmergencyContact({ ...e, name: ev.target.value })} placeholder="Full name" /></div>
              <div className="sb-field-block"><label>Relationship</label><input type="text" value={e.relation || ""} onChange={(ev) => setEmergencyContact({ ...e, relation: ev.target.value })} placeholder="e.g. Parent, Spouse" /></div>
              <div className="sb-field-block sb-full"><label>Contact Number</label><input type="tel" value={e.phone || ""} onChange={(ev) => setEmergencyContact({ ...e, phone: ev.target.value })} placeholder="+91 90000 00000" /></div>
            </div>
          </div>
        </div>

        <div className="sb-card sb-summary-card">
          <h3 style={{ fontSize: 17 }}>Goa Beach Escape</h3>
          <p className="sb-pkg-meta">4N/5D · 2 Adults · Aug 2026</p>
          <div className="sb-summary-row"><span>Package total</span><span>₹39,398</span></div>
          <div className="sb-summary-row"><span>Travellers added</span><span>{t.fullName ? "1" : "0"} / 2</span></div>
          <div className="sb-summary-row sb-total"><span>Running Total</span><span>₹39,398</span></div>
          <button className="sb-btn sb-btn-primary sb-btn-block sb-btn-lg" onClick={handleContinue}>Continue</button>
          {error && (
            <p style={{ color: "#c0392b", marginTop: 10, fontSize: 14 }}>
              <i className="bi bi-exclamation-circle" /> {error}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
