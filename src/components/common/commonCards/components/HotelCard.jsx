import PropTypes from 'prop-types';
import { useHotelCard } from '../hooks/useHotelCard';
import { AMENITY_META } from './amenityIcons';
import './HotelCard.css';

/**
 * HotelCard.jsx
 * -----------------------------------------------------------------------
 * Presentational card for a single hotel on the booking landing page.
 * All state/logic lives in useHotelCard — this component only renders markup.
 *
 * @param {object} props
 * @param {object} props.hotel - hotel record (see propTypes below)
 * @param {(hotel: object) => Promise<void>} [props.onSelect] - async handler, called on "View deal"
 */
function HotelCard({ hotel, onSelect }) {
  const {
    formattedPrice,
    formattedOriginalPrice,
    discountPercent,
    ratingTone,
    reviewSummary,
    distanceLabel,
    urgencyLabel,
    isWishlisted,
    toggleWishlist,
    selectState,
    error,
    handleSelect,
  } = useHotelCard(hotel, { onSelect });

  const isLoading = selectState === 'loading';

  return (
    <article className="hotel-card" aria-labelledby={`hotel-name-${hotel.id}`}>
      {/* Media: photo, wishlist toggle, discount ribbon, rating plaque */}
      <div className="hotel-card__media">
        <img
          className="hotel-card__image"
          src={hotel.image}
          alt={`${hotel.name} exterior`}
          loading="lazy"
        />

        {discountPercent && (
          <span className="hotel-card__ribbon">{discountPercent}% off</span>
        )}

        <button
          type="button"
          className={`hotel-card__wishlist${isWishlisted ? ' is-active' : ''}`}
          aria-pressed={isWishlisted}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={toggleWishlist}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 21s-6.72-4.35-9.33-8.28C.86 9.94 1.62 6.5 4.6 5.2 6.9 4.2 9.2 5 12 7.6c2.8-2.6 5.1-3.4 7.4-2.4 2.98 1.3 3.74 4.74 1.9 7.52C18.72 16.65 12 21 12 21z" />
          </svg>
        </button>

        {hotel.photoCount && (
          <span className="hotel-card__photo-count">
            <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
              <path d="M4 6h3l1.5-2h7L17 6h3a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1zm8 3a5 5 0 100 10 5 5 0 000-10z" />
            </svg>
            {hotel.photoCount}
          </span>
        )}

        <div className={`hotel-card__rating-plaque hotel-card__rating-plaque--${ratingTone}`}>
          <span className="hotel-card__rating-score">{hotel.rating.toFixed(1)}</span>
        </div>
      </div>

      <div className="hotel-card__body">
        {/* Header: name, location, rating summary */}
        <header className="hotel-card__header">
          <div className="hotel-card__title-block">
            <h3 id={`hotel-name-${hotel.id}`} className="hotel-card__name">
              {hotel.name}
            </h3>
            <p className="hotel-card__location">
              <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
                <path d="M12 2a7 7 0 00-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6.5a2.5 2.5 0 010 5z" />
              </svg>
              {hotel.location}
              {distanceLabel && <span className="hotel-card__distance"> · {distanceLabel}</span>}
            </p>
          </div>

          <div className="hotel-card__review-summary">
            <span className={`hotel-card__rating-label hotel-card__rating-label--${ratingTone}`}>
              {hotel.ratingLabel}
            </span>
            <span className="hotel-card__review-count">{reviewSummary}</span>
          </div>
        </header>

        {/* Tags: free cancellation, best seller, etc. */}
        {hotel.tags?.length > 0 && (
          <ul className="hotel-card__tags">
            {hotel.tags.map((tag) => (
              <li key={tag} className="hotel-card__tag">
                {tag}
              </li>
            ))}
          </ul>
        )}

        {/* Amenities strip */}
        <ul className="hotel-card__amenities" aria-label="Amenities">
          {hotel.amenities.map((key) => {
            const meta = AMENITY_META[key];
            if (!meta) return null;
            return (
              <li key={key} className="hotel-card__amenity" title={meta.label}>
                {meta.icon}
                <span className="hotel-card__amenity-label">{meta.label}</span>
              </li>
            );
          })}
        </ul>

        {/* Footer: urgency, price, CTA */}
        <footer className="hotel-card__footer">
          {urgencyLabel && <p className="hotel-card__urgency">{urgencyLabel}</p>}

          <div className="hotel-card__footer-row">
            <div className="hotel-card__price-block">
              {formattedOriginalPrice && (
                <span className="hotel-card__original-price">{formattedOriginalPrice}</span>
              )}
              <span className="hotel-card__price">{formattedPrice}</span>
              <span className="hotel-card__price-suffix">per night</span>
            </div>

            <button
              type="button"
              className="hotel-card__cta"
              onClick={handleSelect}
              disabled={isLoading}
            >
              {isLoading ? 'Loading…' : 'View deal'}
            </button>
          </div>
        </footer>

        {error && (
          <p className="hotel-card__error" role="alert">
            {error}
          </p>
        )}
      </div>
    </article>
  );
}

HotelCard.propTypes = {
  hotel: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    location: PropTypes.string.isRequired,
    distanceFromCenter: PropTypes.number,
    image: PropTypes.string.isRequired,
    photoCount: PropTypes.number,
    rating: PropTypes.number.isRequired,
    ratingLabel: PropTypes.string.isRequired,
    reviewCount: PropTypes.number,
    pricePerNight: PropTypes.shape({
      amount: PropTypes.number.isRequired,
      currency: PropTypes.string.isRequired,
    }).isRequired,
    originalPricePerNight: PropTypes.shape({
      amount: PropTypes.number.isRequired,
      currency: PropTypes.string.isRequired,
    }),
    amenities: PropTypes.arrayOf(PropTypes.string).isRequired,
    tags: PropTypes.arrayOf(PropTypes.string),
    roomsLeft: PropTypes.number,
    isFeatured: PropTypes.bool,
  }).isRequired,
  onSelect: PropTypes.func,
};

export default HotelCard;
