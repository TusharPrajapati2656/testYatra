import { useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { PACKAGE_STEPS } from "../../shared/packageData";
import "./PackageDetails.css";

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "itinerary", label: "Itinerary" },
  { key: "hotel", label: "Hotel" },
  { key: "flight", label: "Flight" },
  { key: "policy", label: "Policy" },
  { key: "faq", label: "FAQ" },
  { key: "reviews", label: "Reviews" },
];

const ITINERARY = [
  ["1", "Arrival & Beach Leisure", "Airport pickup, check-in, evening free at Baga Beach."],
  ["2", "North Goa Sightseeing", "Fort Aguada, Calangute, Anjuna Flea Market (seasonal)."],
  ["3", "Water Sports & South Goa", "Parasailing, jet-ski, Palolem beach visit."],
  ["4", "Leisure Day", "Optional spa or Dudhsagar Falls excursion (add-on)."],
  ["5", "Departure", "Check-out and airport drop."],
];

export default function PackageDetails({ booking, setBooking }) {
  const navigate = useNavigate();
  const { id: routeId } = useParams();
  const location = useLocation();
  const [tab, setTab] = useState("overview");

  const packageId = routeId || "goa-beach-escape";
  const packageTitle = location.state?.title || "Goa Beach Escape";
  const packagePrice = location.state?.price || 16499;
  const isKnownGoaContent = packageId === "goa-beach-escape";

  const hotelName = booking?.hotelName || "Sea Pearl Resort";
  const hotelLocation = booking?.hotelLocation || "Calangute, North Goa";
  const hotelStars = booking?.hotelStars || 4;
  const hotelImage = booking?.hotelImage || "https://picsum.photos/seed/room1/300/200";

  const selectPackage = () => {
    setBooking((b) => ({ ...b, packageId, title: packageTitle }));
    navigate("/package/customize");
  };

  return (
    <>
      <Stepper steps={PACKAGE_STEPS} currentStep={1} variant="banded" />
      <div className="sb-wrap sb-pd-gallery">
        <div className="sb-pd-main" style={{ backgroundImage: "url('https://picsum.photos/seed/goamain/900/700')" }} />
        <div className="sb-pd-side">
          <div style={{ backgroundImage: "url('https://picsum.photos/seed/goa2/500/400')" }} />
          <div style={{ backgroundImage: "url('https://picsum.photos/seed/goa3/500/400')" }} />
        </div>
      </div>

      <div className="sb-wrap sb-pd-layout">
        <div>
          <span className="sb-pill">Domestic · Goa</span>
          <h1 style={{ fontSize: 30, marginTop: 10 }}>{packageTitle} — 4N/5D</h1>
          <p className="sb-lead-dark">Flights from Delhi · {hotelStars}★ {hotelName} · Daily Breakfast · Private Transfers</p>
          {!isKnownGoaContent && (
            <p className="sb-pill" style={{ background: "#fff3cd", color: "#7a5b00" }}>
              Full itinerary content for this destination is coming soon — showing a sample itinerary for now.
            </p>
          )}

          <div className="sb-tabs">
            {TABS.map((t) => (
              <div key={t.key} className={`sb-tab ${tab === t.key ? "sb-active" : ""}`} onClick={() => setTab(t.key)}>
                {t.label}
              </div>
            ))}
          </div>

          {tab === "overview" && (
            <div className="sb-card sb-pd-panel">
              <h4><i className="bi bi-info-circle" /> Package Overview</h4>
              <p>Unwind on Goa's golden beaches with this all-inclusive escape. Enjoy a beachfront stay, curated water sports, and free evenings to explore North Goa's famous shacks and nightlife — all wrapped into one simple price.</p>
              <div className="sb-chip-list">
                <span className="sb-chip"><i className="bi bi-airplane" /> Round-trip flights</span>
                <span className="sb-chip"><i className="bi bi-building" /> 4★ beachfront hotel</span>
                <span className="sb-chip"><i className="bi bi-egg-fried" /> Daily breakfast</span>
                <span className="sb-chip"><i className="bi bi-truck" /> Airport transfers</span>
                <span className="sb-chip"><i className="bi bi-ticket-perforated" /> 2 guided activities</span>
              </div>
            </div>
          )}

          {tab === "itinerary" && (
            <div className="sb-card sb-pd-panel">
              <h4><i className="bi bi-geo-alt" /> Day Wise Itinerary</h4>
              {ITINERARY.map(([d, t, p]) => (
                <div className="sb-day-item" key={d}>
                  <div className="sb-day-badge">Day<br />{d}</div>
                  <div><h5>{t}</h5><p>{p}</p></div>
                </div>
              ))}
            </div>
          )}

          {tab === "hotel" && (
            <div className="sb-card sb-pd-panel">
              <h4><i className="bi bi-building" /> Hotel Details</h4>
              <div className="sb-grid-3" style={{ marginBottom: 16 }}>
                <div className="sb-room-img" style={{ backgroundImage: `url('${hotelImage}')` }} />
                <div className="sb-room-img" style={{ backgroundImage: "url('https://picsum.photos/seed/room2/300/200')" }} />
                <div className="sb-room-img" style={{ backgroundImage: "url('https://picsum.photos/seed/room3/300/200')" }} />
              </div>
              <p><strong>{hotelName}</strong> · {hotelStars}★ · {hotelLocation}</p>
              <p><strong>Room Type:</strong> Deluxe Sea View Room, 1 King Bed, 28 sqm</p>
              <div className="sb-chip-list">
                <span className="sb-chip">Free WiFi</span><span className="sb-chip">Pool</span><span className="sb-chip">AC</span><span className="sb-chip">Sea View</span><span className="sb-chip">Breakfast Included</span>
              </div>
            </div>
          )}

          {tab === "flight" && (
            <div className="sb-card sb-pd-panel">
              <h4><i className="bi bi-airplane-engines" /> Flight Details</h4>
              <div className="sb-option-row"><div><h5>DEL → GOI</h5><p>IndiGo · 06:10 AM – 08:35 AM · Non-stop</p></div><b>Included</b></div>
              <div className="sb-option-row"><div><h5>GOI → DEL</h5><p>IndiGo · 09:20 PM – 11:45 PM · Non-stop</p></div><b>Included</b></div>
            </div>
          )}

          {tab === "policy" && (
            <div className="sb-card sb-pd-panel">
              <h4><i className="bi bi-file-earmark-text" /> Cancellation Policy & Terms</h4>
              <details className="sb-accordion" open><summary>Cancellation Policy</summary><p>Free cancellation up to 15 days before departure. 50% charge within 7–14 days. No refund within 48 hours.</p></details>
              <details className="sb-accordion"><summary>Terms & Conditions</summary><p>Package prices are per person on twin sharing. Government ID proof mandatory at check-in.</p></details>
            </div>
          )}

          {tab === "faq" && (
            <div className="sb-card sb-pd-panel">
              <h4><i className="bi bi-question-circle" /> Frequently Asked Questions</h4>
              <details className="sb-accordion" open><summary>Is this package customizable?</summary><p>Yes — you can change hotels, upgrade rooms, and add activities in the next step.</p></details>
              <details className="sb-accordion"><summary>Are meals included?</summary><p>Daily breakfast is included; lunch and dinner can be added at checkout.</p></details>
            </div>
          )}

          {tab === "reviews" && (
            <div className="sb-card sb-pd-panel">
              <h4><i className="bi bi-star" /> Traveller Reviews <span className="sb-pill" style={{ marginLeft: 8 }}>4.7 / 5 · 312 reviews</span></h4>
              <div className="sb-day-item"><div className="sb-day-badge">A</div><div><h5>Ananya R. — ★★★★★</h5><p>Smooth booking, hotel matched photos exactly.</p></div></div>
              <div className="sb-day-item"><div className="sb-day-badge">R</div><div><h5>Rohit S. — ★★★★</h5><p>Great value package, water sports add-on was worth it.</p></div></div>
            </div>
          )}
        </div>

        <div className="sb-card sb-summary-card">
          <img src="https://picsum.photos/seed/goasummary/400/200" alt={packageTitle} />
          <h3 style={{ fontSize: 17 }}>{packageTitle}</h3>
          <p className="sb-pkg-meta">4N / 5D · 2 Adults</p>
          <div className="sb-summary-row"><span>Base price / person</span><span>₹{packagePrice.toLocaleString("en-IN")}</span></div>
          <div className="sb-summary-row"><span>Taxes & fees</span><span>₹2,000</span></div>
          <div className="sb-summary-row sb-total"><span>Total (2 Adults)</span><span>₹{(packagePrice * 2 + 2000).toLocaleString("en-IN")}</span></div>
          <button className="sb-btn sb-btn-primary sb-btn-block sb-btn-lg" onClick={selectPackage}>Select Package</button>
        </div>
      </div>
    </>
  );
}
