import { money } from "../../../shared/bookingData";
import LazyHotelImage from "./LazyHotelImage";

/**
 * Single hotel result card — media, meta, tags, pricing CTA.
 */
export default function HotelCard({
  hotel,
  isWishlisted,
  onToggleWishlist,
  onOpen,
}) {
  return (
    <article className="sb-hotel-card-item" onClick={() => onOpen(hotel)}>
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

      <div className="sb-hotel-card-main">
        <div className="sb-hotel-card-header">
          <div>
            <div className="sb-hotel-title-row">
              <h3>{hotel.name}</h3>
              <span className="sb-hotel-stars">
                {Array.from({ length: hotel.starRating || 4 }).map((_, idx) => (
                  <i key={idx} className="bi bi-star-fill" />
                ))}
              </span>
            </div>
            <p className="sb-hotel-location">
              <i className="bi bi-geo-alt-fill" /> {hotel.location}
            </p>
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

        <div className="sb-hotel-card-tags">
          {hotel.tags.map((tag) => (
            <span key={tag} className="sb-hotel-tag-pill">
              <i className="bi bi-check-circle-fill" /> {tag}
            </span>
          ))}
        </div>

        <div className="sb-hotel-card-amenities">
          {hotel.amenities.slice(0, 4).map((amenity) => (
            <span key={amenity} className="sb-hotel-amenity-chip">
              {amenity}
            </span>
          ))}
        </div>

        <div className="sb-hotel-card-footer">
          <div className="sb-hotel-perk-note">
            <i className="bi bi-shield-check" />{" "}
            {hotel.deals[0] || "Exclusive Deal"} · Free Cancellation available
          </div>

          <div className="sb-hotel-price-cta">
            <div className="sb-hotel-price-block">
              {hotel.originalPrice > hotel.price && (
                <span className="sb-hotel-old-price">
                  {money(hotel.originalPrice)}
                </span>
              )}
              <div className="sb-hotel-current-price">
                <b>{money(hotel.price)}</b>
                <small>/ night</small>
              </div>
              <span className="sb-hotel-tax-note">
                + {money(Math.round(hotel.price * 0.12))} taxes &amp; fees
              </span>
            </div>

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
    </article>
  );
}
