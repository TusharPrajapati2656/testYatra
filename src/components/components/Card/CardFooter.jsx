import PropTypes from 'prop-types';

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
