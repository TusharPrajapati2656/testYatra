import PropTypes from 'prop-types';

/**
 * CardActions.jsx
 * -----------------------------------------------------------------------
 * Two building blocks that appear in nearly every card:
 *   - WishlistToggle: the heart-icon favorite/wishlist button (verified
 *     byte-identical SVG + interaction across Hotel/Cab/Destination —
 *     only size, position and color differ, which stay in the variant's
 *     --card-* tokens).
 *   - CtaButton: the primary action button with a loading label.
 *
 * Exported together as `CardActions` since they're almost always used as
 * a pair, but each is also exported individually for cards that only need
 * one (e.g. Package has no wishlist heart in the current design).
 */
export function WishlistToggle({
  className = '',
  isActive = false,
  onToggle,
  activeLabel = 'Remove from wishlist',
  inactiveLabel = 'Add to wishlist',
}) {
  return (
    <button
      type="button"
      className={`card__wishlist${isActive ? ' is-active' : ''} ${className}`.trim()}
      aria-pressed={isActive}
      aria-label={isActive ? activeLabel : inactiveLabel}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M12 21s-6.72-4.35-9.33-8.28C.86 9.94 1.62 6.5 4.6 5.2 6.9 4.2 9.2 5 12 7.6c2.8-2.6 5.1-3.4 7.4-2.4 2.98 1.3 3.74 4.74 1.9 7.52C18.72 16.65 12 21 12 21z" />
      </svg>
    </button>
  );
}

WishlistToggle.propTypes = {
  className: PropTypes.string,
  isActive: PropTypes.bool,
  onToggle: PropTypes.func,
  activeLabel: PropTypes.string,
  inactiveLabel: PropTypes.string,
};

export function CtaButton({ className = '', label, loadingLabel = 'Loading…', isLoading, disabled, onClick, children }) {
  return (
    <button type="button" className={`card__cta ${className}`.trim()} onClick={onClick} disabled={disabled}>
      {isLoading ? loadingLabel : children ?? label}
    </button>
  );
}

CtaButton.propTypes = {
  className: PropTypes.string,
  label: PropTypes.node,
  loadingLabel: PropTypes.node,
  isLoading: PropTypes.bool,
  disabled: PropTypes.bool,
  onClick: PropTypes.func,
  children: PropTypes.node,
};

export default function CardActions({ className = '', children }) {
  return <div className={`card__actions ${className}`.trim()}>{children}</div>;
}

CardActions.propTypes = {
  className: PropTypes.string,
  children: PropTypes.node,
};
