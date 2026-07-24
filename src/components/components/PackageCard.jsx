import PropTypes from 'prop-types';
import { Card, CardFooter, CtaButton } from './Card';
import './PackageCard.css';

/**
 * PackageCard.jsx
 * -----------------------------------------------------------------------
 * Presentational card for a single holiday package. Extracted from the
 * inline `.fpk-card` markup that used to live directly in
 * FeaturedPackages.jsx, composed from the shared <Card> primitive system
 * so it participates in the same reusable architecture as Hotel/Cab/
 * Destination. No async state here (package selection is a synchronous
 * route navigation, same as the original) — routing stays owned by the
 * caller via `onView`.
 *e
 * @param {object} props
 * @param {object} props.pkg - package record (see propTypes below)
 * @param {(pkg: object) => void} [props.onView] - called on "View Details"
 */
function PackageCard({ pkg, onView }) {
  return (
    <Card
      variant="package"
      className="fpk-card"
      ariaLabelledBy={`package-name-${pkg.id}`}
      media={
        <div className="fpk-thumb">
          <img src={pkg.link} alt="" />
          <span className="fpk-tag">{pkg.tag}</span>
        </div>
      }
    >
      <div className="fpk-body">
        <div className="fpk-top">
          <h3 id={`package-name-${pkg.id}`}>{pkg.destination}</h3>
          <span className="fpk-rating">
            <i className="bi bi-star-fill" aria-hidden="true" />
            {pkg.rating}
          </span>
        </div>
        <p className="fpk-country">{pkg.country}</p>

        <div className="fpk-meta">
          <span>
            <i className="bi bi-calendar3" aria-hidden="true" />
            {pkg.nights}N / {pkg.days}D
          </span>
          <span>
            <i className="bi bi-people" aria-hidden="true" />
            {pkg.reviews} reviews
          </span>
        </div>

        <CardFooter className="fpk-foot">
          <div className="fpk-price-block">
            <small className="fpk-price-label">Starting from</small>
            <div className="fpk-price-row">
              <b className="fpk-price-current">{`₹${pkg.price.toLocaleString('en-IN')}`}</b>
              {pkg.oldPrice != null && (
                <s className="fpk-price-old">{`₹${pkg.oldPrice.toLocaleString('en-IN')}`}</s>
              )}
            </div>
          </div>

          <CtaButton
            className="fpk-view-btn"
            label="View Details"
            onClick={() => onView?.(pkg)}
          />
        </CardFooter>
      </div>
    </Card>
  );
}

PackageCard.propTypes = {
  pkg: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    destination: PropTypes.string.isRequired,
    country: PropTypes.string.isRequired,
    tag: PropTypes.string,
    nights: PropTypes.number.isRequired,
    days: PropTypes.number.isRequired,
    rating: PropTypes.number.isRequired,
    reviews: PropTypes.number.isRequired,
    price: PropTypes.number.isRequired,
    oldPrice: PropTypes.number,
    link: PropTypes.string.isRequired,
  }).isRequired,
  onView: PropTypes.func,
};

export default PackageCard;
