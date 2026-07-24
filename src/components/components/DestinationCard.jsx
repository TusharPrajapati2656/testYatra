import PropTypes from 'prop-types';
import { useDestinationCard } from "../../hooks/useDestinationCard";
import { Card, CardFooter, CardPrice, WishlistToggle, CtaButton } from "./Card";
import './DestinationCard.css';

/**
 * DestinationCard.jsx
 * -----------------------------------------------------------------------
 * Presentational card for a single flight destination on the landing page.
 * All state/logic lives in useDestinationCard — this component only renders
 * markup, composed from the shared <Card> primitive system.
 *
 * @param {object} props
 * @param {object} props.destination - destination record (see propTypes below)
 * @param {(destination: object) => Promise<void>} [props.onExplore] - async handler, called on "Explore flights"
 */
function DestinationCard({ destination, onExplore }) {
  const {
    formattedFare,
    stopsLabel,
    hasDiscount,
    isWishlisted,
    toggleWishlist,
    exploreState,
    error,
    handleExplore,
  } = useDestinationCard(destination, { onExplore });

  const isLoading = exploreState === 'loading';

  return (
    <Card
      variant="destination"
      className="dest-card"
      ariaLabelledBy={`dest-name-${destination.id}`}
      media={
        <div className="dest-card__media">
          <img
            className="dest-card__image"
            src={destination.image}
            alt={`${destination.city}, ${destination.country}`}
            loading="lazy"
          />

          {destination.isTrending && <span className="dest-card__trending">Trending</span>}

          <WishlistToggle
            className="dest-card__wishlist"
            isActive={isWishlisted}
            onToggle={toggleWishlist}
          />

          <div className="dest-card__title-overlay">
            <h3 id={`dest-name-${destination.id}`} className="dest-card__city">
              {destination.city}
            </h3>
            <p className="dest-card__country">{destination.country}</p>
          </div>
        </div>
      }
    >
      <div className="dest-card__body">
        {/* Route strip — signature "departure board" element */}
        <div className="dest-card__route" role="group" aria-label="Flight route">
          <span className="dest-card__code">{destination.originCode}</span>

          <span className="dest-card__path" aria-hidden="true">
            <svg viewBox="0 0 100 24" className="dest-card__path-svg" preserveAspectRatio="none">
              <path d="M2 20 Q50 -6 98 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 4" />
            </svg>
            <svg className="dest-card__plane" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
              <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2.5 1.8V22l3.5-1 3.5 1v-1.2L13 19v-5.5z" />
            </svg>
          </span>

          <span className="dest-card__code">{destination.destinationCode}</span>
        </div>

        <div className="dest-card__flight-meta">
          <span className="dest-card__stops">{stopsLabel}</span>
          <span className="dest-card__dot-sep" aria-hidden="true">&middot;</span>
          <span className="dest-card__duration">{destination.durationLabel}</span>
        </div>

        <p className="dest-card__best-time">
          <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
            <path d="M12 2a10 10 0 1010 10A10 10 0 0012 2zm1 10.5l4.2 2.5-.75 1.25L11 13V6h2z" />
          </svg>
          Best time to fly: {destination.bestTimeToFly}
        </p>

        {/* Footer: fare, discount, CTA */}
        <CardFooter className="dest-card__footer">
          <CardPrice
            className="dest-card__fare-block"
            label="Starting from"
            labelClassName="dest-card__fare-label"
            price={formattedFare}
            priceClassName="dest-card__fare"
            discount={hasDiscount ? destination.discountPercent : undefined}
            discountClassName="dest-card__discount"
          />

          <CtaButton
            className="dest-card__cta"
            label="Explore flights"
            loadingLabel="Searching…"
            isLoading={isLoading}
            disabled={isLoading}
            onClick={handleExplore}
          />
        </CardFooter>

        {error && (
          <p className="dest-card__error" role="alert">
            {error}
          </p>
        )}
      </div>
    </Card>
  );
}

DestinationCard.propTypes = {
  destination: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    city: PropTypes.string.isRequired,
    country: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
    originCode: PropTypes.string.isRequired,
    destinationCode: PropTypes.string.isRequired,
    stops: PropTypes.number.isRequired,
    durationLabel: PropTypes.string.isRequired,
    startingFare: PropTypes.shape({
      amount: PropTypes.number.isRequired,
      currency: PropTypes.string.isRequired,
    }).isRequired,
    discountPercent: PropTypes.number,
    bestTimeToFly: PropTypes.string.isRequired,
    isTrending: PropTypes.bool,
  }).isRequired,
  onExplore: PropTypes.func,
};

export default DestinationCard;
