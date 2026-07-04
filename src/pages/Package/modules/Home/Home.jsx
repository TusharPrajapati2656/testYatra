 import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { defaultSearch, featuredPackages } from "../../shared/packageData";
import "./Home.css";

export default function Home({ search, setSearch }) {
  const navigate = useNavigate();
  const s = search || defaultSearch;

  const update = (field, value) => setSearch({ ...s, [field]: value });

  return (
    <>
      <section className="sb-hero">
        <div className="sb-wrap sb-hero-inner">
          <div>
            <span className="sb-eyebrow">● 2,400+ curated holidays</span>
            <h1>
              Your next story
              <br /> starts with <em>one search.</em>
            </h1>
            <p className="sb-lead">
              Handpicked domestic & international packages — flights, stays
              and experiences bundled into one easy price.
            </p>
            <div className="sb-hero-stats">
              <div><strong>180+</strong><span>Destinations</span></div>
              <div><strong>50K+</strong><span>Happy travellers</span></div>
              <div><strong>4.8/5</strong><span>Average rating</span></div>
            </div>
          </div>
          <div className="sb-hero-art">
            <div className="sb-route-map">
              <span className="sb-route-dot sb-route-start" />
              <span className="sb-route-line" />
              <i className="bi bi-airplane sb-route-plane" />
              <span className="sb-route-line" />
              <span className="sb-route-dot sb-route-end" />
            </div>
            <div className="sb-route-labels">
              <span className="sb-mono">DEL</span>
              <span className="sb-mono">GOI</span>
            </div>
          </div>
        </div>
      </section>

      <div className="sb-wrap">
        <div className="sb-search-panel">
          <div className="sb-type-toggle">
            {["Domestic", "International"].map((t) => (
              <button
                key={t}
                className={s.packageType === t ? "sb-active" : ""}
                onClick={() => update("packageType", t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="sb-search-grid">
            <div className="sb-field">
              <label>Destination</label>
              <select value={s.destination} onChange={(e) => update("destination", e.target.value)}>
                <option>Goa, India</option>
                <option>Manali, India</option>
                <option>Kerala, India</option>
                <option>Bali, Indonesia</option>
                <option>Dubai, UAE</option>
              </select>
            </div>
            <div className="sb-field">
              <label>Departure City</label>
              <select value={s.departureCity} onChange={(e) => update("departureCity", e.target.value)}>
                <option>Delhi</option>
                <option>Mumbai</option>
                <option>Bengaluru</option>
                <option>Hyderabad</option>
              </select>
            </div>
            <div className="sb-field">
              <label>Travel Month / Dates</label>
              <input type="text" value={s.dates} onChange={(e) => update("dates", e.target.value)} placeholder="Aug 2026" />
            </div>
            <div className="sb-field">
              <label>Duration</label>
              <select value={s.duration} onChange={(e) => update("duration", e.target.value)}>
                <option>3N / 4D</option>
                <option>5N / 6D</option>
                <option>7N / 8D</option>
              </select>
            </div>
            <div className="sb-field">
              <label>Travellers</label>
              <select value={s.travellers} onChange={(e) => update("travellers", e.target.value)}>
                <option>2 Adults</option>
                <option>2 Adults, 1 Child</option>
                <option>4 Adults</option>
              </select>
            </div>
            <div className="sb-search-action">
              <button className="sb-btn sb-btn-primary sb-btn-lg" onClick={() => navigate("/package/goa-beach-escape/hotels")}>
                <i className="bi bi-search" /> Search
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="sb-section">
        <div className="sb-wrap">
          <div className="sb-section-head">
            <span className="sb-pill">Trending now</span>
            <h2>Popular holiday packages</h2>
          </div>
          <div className="sb-grid-3">
            {featuredPackages.map((p) => (
              <div key={p.id} className="sb-pkg-card" onClick={() => navigate(`/package/${p.id}/hotels`)}>
                <div className="sb-pkg-img" style={{ backgroundImage: `url('${p.image}')` }}>
                  <span className="sb-badge">{p.badge}</span>
                </div>
                <div className="sb-pkg-body">
                  <h3>{p.title}</h3>
                  <p className="sb-pkg-meta">{p.meta}</p>
                  <div className="sb-price-row">
                    <span className="sb-price">{p.price}<small>/person</small></span>
                    <span className="sb-btn sb-btn-outline sb-btn-sm">View</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sb-section" style={{ paddingTop: 0 }}>
        <div className="sb-wrap">
          <div className="sb-section-head">
            <span className="sb-pill">Why Wanderlust</span>
            <h2>Booking made refreshingly simple</h2>
          </div>
          <div className="sb-grid-3">
            <div className="sb-card"><h4><i className="bi bi-shield-lock" /> Best Price Promise</h4><p>Found it cheaper elsewhere? We'll match it, no questions asked.</p></div>
            <div className="sb-card"><h4><i className="bi bi-sliders" /> Fully Customizable</h4><p>Swap hotels, add activities, or upgrade flights in a few taps.</p></div>
            <div className="sb-card"><h4><i className="bi bi-headset" /> 24×7 Trip Support</h4><p>A real human on call throughout your journey, always.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
