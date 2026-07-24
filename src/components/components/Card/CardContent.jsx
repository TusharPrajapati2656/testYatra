import PropTypes from 'prop-types';

/**
 * CardContent.jsx
 * -----------------------------------------------------------------------
 * Thin wrapper for a card's body/unique sections (route strips, amenities,
 * tags, features...). Optionally renders a `tags`/`features` list directly
 * so simple cases don't need custom JSX at all; anything more specific
 * (Cab's route strip, Destination's flight path SVG) is passed as children.
 */
export default function CardContent({ className = '', tags, features, children }) {
  return (
    <div className={`card__content ${className}`.trim()}>
      {tags?.length > 0 && (
        <ul className="card__tags">
          {tags.map((tag) => (
            <li key={tag} className="card__tag">
              {tag}
            </li>
          ))}
        </ul>
      )}

      {features?.length > 0 && (
        <ul className="card__features" aria-label="Features">
          {features.map((feature) => (
            <li key={feature.key ?? feature.label} className="card__feature" title={feature.label}>
              {feature.icon}
              <span className="card__feature-label">{feature.label}</span>
            </li>
          ))}
        </ul>
      )}

      {children}
    </div>
  );
}

CardContent.propTypes = {
  className: PropTypes.string,
  tags: PropTypes.arrayOf(PropTypes.string),
  features: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      label: PropTypes.node.isRequired,
      icon: PropTypes.node,
    })
  ),
  children: PropTypes.node,
};
