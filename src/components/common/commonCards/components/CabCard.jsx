import PropTypes from 'prop-types';
import { useCabCard } from '../hooks/useCabCard';
import './CabCard.css';

/**
 * CabCard.jsx
 * -----------------------------------------------------------------------
 * Presentational card for a single cab option on the booking landing page.
 * All state/logic lives in useCabCard — this component only renders markup.
 *
 * @param {object} props
 * @param {object} props.cab - cab record (see propTypes below)
 * @param {(cab: object) => Promise<void>} [props.onBook] - async handler, called on "Book now"
 */
function CabCard({ cab, onBook }) {
  const {
    formattedFare,
    etaLabel,
    ratingStars,
    availability,
    isFavorite,
    toggleFavorite,
    bookingState,
    error,
    handleBook,
    isBookable,
  } = useCabCard(cab, { onBook });

  const isLoading = bookingState === 'loading';
  const isBooked = bookingState === 'success';

  return (
    <article className="cab-cards" aria-labelledby={`cab-name-${cab.id}`}>
      {/* Media: cab image, favorite toggle, availability badge */}
      <div className="cab-cards__media">
        <img
          className="cab-cards__image"
          src={cab.image}
          alt={`${cab.name} exterior`}
          loading="lazy"
        />

        <button
          type="button"
          className={`cab-cards__favorite${isFavorite ? ' is-active' : ''}`}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          onClick={toggleFavorite}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 21s-6.72-4.35-9.33-8.28C.86 9.94 1.62 6.5 4.6 5.2 6.9 4.2 9.2 5 12 7.6c2.8-2.6 5.1-3.4 7.4-2.4 2.98 1.3 3.74 4.74 1.9 7.52C18.72 16.65 12 21 12 21z" />
          </svg>
        </button>

        <span className={`cab-cards__badge cab-cards__badge--${availability.tone}`}>
          {availability.label}
        </span>
      </div>

      {/* Header: name, category, rating */}
      <header className="cab-cards__header">
        <div className="cab-cards__title-block">
          <h3 id={`cab-name-${cab.id}`} className="cab-cards__name">
            {cab.name}
          </h3>
          <p className="cab-cards__subtitle">
            {cab.category} &middot; {cab.seats} seats{cab.ac ? ' · AC' : ''}
          </p>
        </div>

        <div className="cab-cards__rating" aria-label={`Rated ${cab.rating.toFixed(1)} out of 5`}>
          <div className="cab-cards__stars" aria-hidden="true">
            {ratingStars.map((filled, index) => (
              <svg
                key={index}
                className={`cab-cards__star${filled ? ' is-filled' : ''}`}
                viewBox="0 0 20 20"
                width="12"
                height="12"
              >
                <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1 1 5.79L10 14.9l-5.21 2.61 1-5.79-4.21-4.1 5.82-.85z" />
              </svg>
            ))}
          </div>
          <span className="cab-cards__rating-value">{cab.rating.toFixed(1)}</span>
        </div>
      </header>

      {/* Route strip — signature "taxi meter" trip visualization */}
      <div className="cab-cards__route" role="group" aria-label="Trip route">
        <div className="cab-cards__route-point">
          <span className="cab-cards__dot cab-cards__dot--pickup" aria-hidden="true" />
          <span className="cab-cards__route-label">{cab.pickup}</span>
        </div>

        <div className="cab-cards__route-line" aria-hidden="true">
          <span className="cab-cards__route-progress" />
        </div>

        <div className="cab-cards__route-point">
          <span className="cab-cards__dot cab-cards__dot--drop" aria-hidden="true" />
          <span className="cab-cards__route-label">{cab.drop}</span>
        </div>
      </div>

      {/* Footer: ETA, fare meter, CTA */}
      <footer className="cab-cards__footer">
        <div className="cab-cards__meta">
          <span className="cab-cards__eta">
            <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">
              <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm.75 8.25H14v1.5h-4.75v-6h1.5z" />
            </svg>
            {etaLabel}
          </span>
          <span className="cab-cards__distance">{cab.distanceKm} km</span>
        </div>

        <div className="cab-cards__fare-block">
          <span className="cab-cards__fare-label">Est. fare</span>
          <span className="cab-cards__fare">{formattedFare}</span>
        </div>

        <button
          type="button"
          className="cab-cards__book-btn"
          onClick={handleBook}
          disabled={!isBookable || isLoading}
        >
          {isLoading && 'Booking…'}
          {isBooked && 'Booked ✓'}
          {!isLoading && !isBooked && (isBookable ? 'Book now' : 'Unavailable')}
        </button>
      </footer>

      {error && (
        <p className="cab-cards__error" role="alert">
          {error}
        </p>
      )}
    </article>
  );
}

CabCard.propTypes = {
  cab: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    seats: PropTypes.number.isRequired,
    luggage: PropTypes.number,
    ac: PropTypes.bool,
    rating: PropTypes.number.isRequired,
    etaMinutes: PropTypes.number,
    distanceKm: PropTypes.number,
    fare: PropTypes.shape({
      amount: PropTypes.number.isRequired,
      currency: PropTypes.string.isRequired,
    }).isRequired,
    pickup: PropTypes.string.isRequired,
    drop: PropTypes.string.isRequired,
    availability: PropTypes.oneOf(['available', 'limited', 'unavailable']).isRequired,
  }).isRequired,
  onBook: PropTypes.func,
};

export default CabCard;
