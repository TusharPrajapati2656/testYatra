import PropTypes from 'prop-types';
import { useCabCard } from '../../hooks/useCabCard';
import { Card, CardFooter, WishlistToggle, CtaButton } from "./Card";
import './CabCard.css';

/**
 * CabCard.jsx
 * -----------------------------------------------------------------------
 * Presentational card for a single cab option on the booking landing page.
 * All state/logic lives in useCabCard — this component only renders markup,
 * composed from the shared <Card> primitive system.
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
    <Card
      variant="cab"
      className="cab-cards"
      ariaLabelledBy={`cab-name-${cab.id}`}
      media={
        <div className="cab-cards__media">
          <img
            className="cab-cards__image"
            src={cab.image}
            alt={`${cab.name} exterior`}
            loading="lazy"
          />

          <WishlistToggle
            className="cab-cards__favorite"
            isActive={isFavorite}
            onToggle={toggleFavorite}
            activeLabel="Remove from favorites"
            inactiveLabel="Add to favorites"
          />

          <span className={`cab-cards__badge cab-cards__badge--${availability.tone}`}>
            {availability.label}
          </span>
        </div>
      }
    >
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

      {/* Footer: ETA, fare meter, CTA — grid layout is Cab-specific, so
          CardFooter is used in "bare" mode (no generic row class forced) */}
      <CardFooter className="cab-cards__footer" bare>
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

        <CtaButton
          className="cab-cards__book-btn"
          loadingLabel="Booking…"
          isLoading={isLoading}
          disabled={!isBookable || isLoading}
          onClick={handleBook}
        >
          {isBooked && 'Booked ✓'}
          {!isBooked && (isBookable ? 'Book now' : 'Unavailable')}
        </CtaButton>
      </CardFooter>

      {error && (
        <p className="cab-cards__error" role="alert">
          {error}
        </p>
      )}
    </Card>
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
