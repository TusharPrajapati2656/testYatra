export default function OverviewSection({
  hotel,
  isDescExpanded,
  onToggleDesc,
  onOpenModal,
}) {
  return (
    <div className="sb-hd-overview-main">
      <article>
        <div className="sb-hd-section-header">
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
        </div>
      </div>

      <article>
        <div className="sb-hd-block-header">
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
    </div>
  );
}