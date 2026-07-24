import PropTypes from 'prop-types';

/**
 * CardBadge.jsx
 * -----------------------------------------------------------------------
 * A single badge/chip/ribbon/tag. Renders standalone (e.g. a discount
 * ribbon pinned to the media block) or in a row via the `badges` prop on
 * CardHeader/CardContent-adjacent usage. `tone` picks a semantic color
 * (via --card-* tokens) without any component needing its own CSS.
 */
export default function CardBadge({ tone = 'default', icon, className = '', children }) {
  return (
    <span className={`card__badge card__badge--${tone} ${className}`.trim()}>
      {icon && <span className="card__badge-icon" aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}

CardBadge.propTypes = {
  tone: PropTypes.oneOf(['default', 'highlight', 'success', 'warning', 'danger', 'trending']),
  icon: PropTypes.node,
  className: PropTypes.string,
  children: PropTypes.node,
};
