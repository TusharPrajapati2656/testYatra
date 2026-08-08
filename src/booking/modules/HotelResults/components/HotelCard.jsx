import { money } from "../../../shared/bookingData";
import LazyHotelImage from "./LazyHotelImage";

/**
 * ==========================================================================
 * Professional HotelCard Component
 * Content-driven layout — card height follows content, image fills media column.
 * ==========================================================================
 */
export default function HotelCard({
  hotel,
  isWishlisted,
  onToggleWishlist,
  onOpen,
  isQuoteSelected,
  onToggleQuote,
  isCompareSelected,
  onToggleCompare,
  compareDisabled,
}) {
  return (
    <article className="sb-hotel-card-item" onClick={() => onOpen(hotel)}>
      {/* Media / Gallery Section */}
      <div className="sb-hotel-card-media">
        <LazyHotelImage
          src={hotel.imageUrl}
          images={hotel.images}
          alt={hotel.name}
        />

        {hotel.discountPercent > 0 && (
          <span className="sb-hotel-badge-discount">
            {hotel.discountPercent}% OFF
          </span>
        )}

        <button
          type="button"
          className={`sb-hotel-wishlist-btn ${isWishlisted ? "active" : ""}`}
          onClick={(e) => onToggleWishlist(e, hotel.id)}
          aria-label="Wishlist hotel"
        >
          <i className={`bi ${isWishlisted ? "bi-heart-fill" : "bi-heart"}`} />
        </button>

        <span className="sb-hotel-photo-badge">
          <i className="bi bi-camera" /> {hotel.photoCount} Photos
        </span>
      </div>

      {/* Main Content Details */}
      <div className="sb-hotel-card-main">
        <div className="sb-hotel-card-header">
          <div className="sb-hotel-meta-wrapper">
            <div className="sb-hotel-title-row">
              <h3>{hotel.name}</h3>
              <span
                className="sb-hotel-stars"
                aria-label={`${hotel.starRating || 4} out of 5 stars`}
              >
                {Array.from({ length: hotel.starRating || 4 }).map((_, idx) => (
                  <i key={idx} className="bi bi-star-fill" />
                ))}
              </span>
            </div>
            <address className="sb-hotel-location">
              <i className="bi bi-geo-alt-fill" /> {hotel.location}
            </address>
          </div>

          <div className="sb-hotel-rating-box">
            <div className="sb-hotel-rating-score">
              {hotel.rating.toFixed(1)}
            </div>
            <div className="sb-hotel-rating-text">
              <b>{hotel.ratingLabel}</b>
              <small>{hotel.reviewCount} reviews</small>
            </div>
          </div>
        </div>

        {/* Tags / Badges */}
        {hotel.tags?.length > 0 && (
          <div className="sb-hotel-card-tags">
            {hotel.tags.map((tag) => (
              <span key={tag} className="sb-hotel-tag-pill">
                <i className="bi bi-check-circle-fill" /> {tag}
              </span>
            ))}
          </div>
        )}

        {/* Amenities Chips */}
        {hotel.amenities?.length > 0 && (
          <div className="sb-hotel-card-amenities">
            {hotel.amenities.map((amenity) => (
              <span key={amenity} className="sb-hotel-amenity-chip">
                {amenity}
              </span>
            ))}
          </div>
        )}

        {/* Footer & Actions */}
        <div className="sb-hotel-card-footer">
          <div className="sb-hotel-perk-note">
            <i className="bi bi-shield-check" />{" "}
            {hotel.deals?.[0] || "Exclusive Deal"} · Free Cancellation available
          </div>

          <div className="sb-hotel-price-cta">
            <div className="sb-hotel-price-block">
              <div className="sb-hotel-current-price">
                <b>{money(hotel.price)}</b>
                <small>/ night</small>
              </div>
              <span className="sb-hotel-tax-note">
                + {money(Math.round(hotel.price * 0.12))} taxes &amp; fees
              </span>
            </div>

            <div className="sb-hotel-action-buttons">
              {onToggleCompare && (
                <button
                  type="button"
                  className={`sb-btn-compare ${isCompareSelected ? "selected" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleCompare(hotel);
                  }}
                  disabled={compareDisabled && !isCompareSelected}
                  title={
                    isCompareSelected
                      ? "Remove from comparison"
                      : compareDisabled
                        ? "Maximum 5 hotels for comparison"
                        : "Add to comparison"
                  }
                  aria-pressed={isCompareSelected}
                >
                  <i
                    className={`bi ${
                      isCompareSelected
                        ? "bi-check2-square"
                        : "bi-columns-gap"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{isCompareSelected ? "Compared" : "Compare"}</span>
                </button>
              )}

              {onToggleQuote && (
                <button
                  type="button"
                  className={`sb-btn-share-quote ${isQuoteSelected ? "selected" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleQuote(hotel);
                  }}
                  title="Add to agent quote for WhatsApp share"
                >
                  <i
                    className={`bi ${
                      isQuoteSelected ? "bi-check-circle-fill" : "bi-quote"
                    }`}
                  />
                  <span>{isQuoteSelected ? "Quote Added" : "Share Quote"}</span>
                </button>
              )}

              <button
                type="button"
                className="sb-btn-view-hotel"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpen(hotel);
                }}
              >
                View Hotel <i className="bi bi-chevron-right" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}