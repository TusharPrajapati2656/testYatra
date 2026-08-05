import PropTypes from 'prop-types';

/**
 * CardFooter.jsx
 * -----------------------------------------------------------------------
 * Footer row, typically pairing CardPrice (left) with CardActions/CtaButton
 * (right). Two layouts, matching the two real shapes found across the
 * original cards — forcing everything into one shape would have changed
 * Cab's flex layout (verified against the original CSS before choosing):
 *
 *   - `stacked=false` (default): the <footer> itself is the flex row.
 *     Matches Cab (3 children: meta/fare/button) and Destination/Package
 *     (2 children: price/button).
 *   - `stacked=true`: an optional `beforeContent` (e.g. an urgency
 *     message) renders above a nested `.card__footer-row`. Matches Hotel.
 */
export default function CardFooter({ className = '', stacked = false, bare = false, rowClassName = '', beforeContent, children }) {
  if (stacked) {
    return (
      <footer className={`card__footer ${className}`.trim()}>
        {beforeContent}
        <div className={`card__footer-row ${rowClassName}`.trim()}>{children}</div>
      </footer>
    );
  }

  if (bare) {
    // Layout fully owned by the variant's own CSS (e.g. Cab's 3-column grid) —
    // no generic row class is added so it can't be overridden/conflict.
    return <footer className={`card__footer ${className}`.trim()}>{children}</footer>;
  }

  return <footer className={`card__footer card__footer--row ${className}`.trim()}>{children}</footer>;
}

CardFooter.propTypes = {
  className: PropTypes.string,
  stacked: PropTypes.bool,
  bare: PropTypes.bool,
  rowClassName: PropTypes.string,
  beforeContent: PropTypes.node,
  children: PropTypes.node,
};
