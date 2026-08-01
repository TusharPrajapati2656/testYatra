export default function HotelHeader({ hotel, onBack }) {
  return (
    <>
      <button type="button" className="sb-hd-back" onClick={onBack}>
        <i className="bi bi-arrow-left" /> Back to Search Results
      </button>
      <header className="sb-hd-header-meta">
        <div className="sb-hd-property-title">
          <h1>{hotel.name}</h1>
          <p className="sb-hd-address">
            <i className="bi bi-geo-alt-fill" aria-hidden="true" />
            {hotel.address || hotel.location || `${hotel.area || ""}${hotel.area && hotel.city ? ", " : ""}${hotel.city || ""}`}
          </p>
        </div>
        <div className="sb-hd-rating-header">
          <span className="sb-hd-rating-badge">
            <i className="bi bi-star-fill" /> {hotel.rating || 4.5}
          </span>
          <b>Excellent</b>
          <small>{hotel.reviewCount || 0} Verified Ratings</small>
        </div>
      </header>
    </>
  );
}
