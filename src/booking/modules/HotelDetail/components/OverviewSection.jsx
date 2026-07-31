export default function OverviewSection({
  hotel,
  isDescExpanded,
  onToggleDesc,
  onOpenModal,
}) {
  return (
    <div className="sb-hd-overview-main">
      <article className="sb-hd-block">
        <div className="sb-hd-section-header">
          <span className="sb-hd-section-badge">About</span>
          <h3 className="sb-hd-title">Property Overview</h3>
        </div>
        <p className={`sb-hd-desc ${isDescExpanded ? "sb-hd-desc-expanded" : ""}`}>
          {hotel.description}
        </p>
        <button
          type="button"
          className="sb-hd-readmore-btn"
          onClick={onToggleDesc}
        >
          {isDescExpanded ? "Show less" : "Read more"}
          <i className={`bi bi-chevron-${isDescExpanded ? "up" : "down"}`} />
        </button>
      </article>

      <div className="sb-hd-perks-banner">
        {[
          { icon: "bi-wifi", title: "Free Wi-Fi", sub: "High-speed throughout" },
          { icon: "bi-water", title: "Infinity Pool", sub: "Rooftop access" },
          { icon: "bi-cup-hot-fill", title: "Breakfast", sub: "Included options" },
        ].map((p) => (
          <div key={p.title} className="sb-hd-perk-item">
            <i className={`bi ${p.icon}`} />
            <div>
              <strong>{p.title}</strong>
              <small>{p.sub}</small>
            </div>
          </div>
        ))}
      </div>

      <div className="sb-hd-grid-2">
        <div
          className="sb-hd-interactive-card sb-hd-card-highlight"
          onClick={() => onOpenModal("highlights")}
          role="button"
          tabIndex={0}
        >
          <div className="sb-hd-card-head">
            <h3>
              <i className="bi bi-stars" /> Property Highlights
            </h3>
            <span className="sb-hd-link">
              View All <i className="bi bi-arrow-right-short" />
            </span>
          </div>
          <p>Signature experiences that define this property.</p>
          <div className="sb-hd-tags-preview">
            {hotel.highlights?.map((h, i) => (
              <span key={i} className="sb-hd-pill">
                <i className="bi bi-sparkles" /> {h.title}
              </span>
            ))}
          </div>
        </div>

        <div
          className="sb-hd-interactive-card sb-hd-card-activities"
          onClick={() => onOpenModal("activities")}
          role="button"
          tabIndex={0}
        >
          <div className="sb-hd-card-head">
            <h3>
              <i className="bi bi-compass" /> Activities & Experiences
            </h3>
            <span className="sb-hd-link">
              Explore All <i className="bi bi-arrow-right-short" />
            </span>
          </div>
          <p>From sunrise yoga to sunset yacht cruises.</p>
          <div className="sb-hd-tags-preview">
            {hotel.activities?.map((a, i) => (
              <span key={i} className="sb-hd-pill">
                <i className="bi bi-pin-map" /> {a.title}
              </span>
            ))}
          </div>
        </div>
      </div>

      <article className="sb-hd-block">
        <div className="sb-hd-block-header">
          <span className="sb-hd-section-badge">Comforts</span>
          <h3>Key Amenities</h3>
        </div>
        <div className="sb-hotel-amenities">
          {hotel.amenities?.map((item) => (
            <span key={item} className="sb-amenity-chip">
              <i className="bi bi-check-circle-fill" /> {item}
            </span>
          ))}
        </div>
      </article>

      <article className="sb-hd-block">
        <div className="sb-hd-block-header">
          <span className="sb-hd-section-badge">Gastronomy</span>
          <h3>In-House Dining & Cafes</h3>
        </div>
        <div className="sb-hd-dining-grid">
          {hotel.dining?.map((d, i) => (
            <div key={i} className="sb-hd-dining-card">
              <div className="sb-hd-dining-icon">
                <i className="bi bi-cup-hot-fill" />
              </div>
              <div className="sb-hd-dining-details">
                <h4>{d.name}</h4>
                <p>{d.cuisine}</p>
                <span className="sb-hd-dining-time">
                  <i className="bi bi-clock" /> {d.timing}
                </span>
              </div>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}