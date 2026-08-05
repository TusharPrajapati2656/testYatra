import PropTypes from 'prop-types';

/**
 * Card.jsx
 * -----------------------------------------------------------------------
 * The single reusable card shell for every booking surface (Flight/
 * Destination, Hotel, Cab, Holiday Package — and any future service).
 * It owns the outer semantic element, the variant/size/shadow/border/hover
 * modifiers, and the loading/disabled/clickable states. Everything else
 * (header, media, content, footer, badges, price, actions) is composed by
 * the consumer via children/props, so each vertical keeps its own exact
 * markup and — because color/spacing tokens are variant-scoped CSS custom
 * properties, not hardcoded values — its own exact visual identity.
 *
 * @param {'flight'|'hotel'|'cab'|'package'|'default'} [variant] - selects the --card-* token set
 * @param {'sm'|'md'|'lg'} [size]
 * @param {'none'|'sm'|'md'|'lg'} [shadow]
 * @param {boolean} [border]
 * @param {boolean} [hover] - enable the hover lift/shadow transition
 * @param {boolean} [clickable] - renders as a keyboard-focusable, Enter/Space-activatable card
 * @param {boolean} [loading] - shows the skeleton-shimmer state, disables interaction
 * @param {boolean} [disabled]
 * @param {string} [ariaLabelledBy] - id of the element that names this card (usually the title)
 * @param {React.ReactNode} [media] - image/media block, rendered above content
 * @param {() => void} [onClick] - only wired up when `clickable` is true
 */
export default function Card({
  variant = 'default',
  size = 'md',
  shadow = 'sm',
  border = true,
  hover = true,
  clickable = false,
  loading = false,
  disabled = false,
  className = '',
  ariaLabelledBy,
  media,
  onClick,
  children,
}) {
  const classes = [
    'card',
    `card--${variant}`,
    `card--${size}`,
    `card--shadow-${shadow}`,
    border && 'card--border',
    hover && !disabled && !loading && 'card--hover',
    clickable && 'card--clickable',
    loading && 'card--loading',
    disabled && 'card--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const interactiveProps = clickable
    ? {
        role: 'button',
        tabIndex: disabled || loading ? -1 : 0,
        onClick: disabled || loading ? undefined : onClick,
        onKeyDown: (event) => {
          if (disabled || loading) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onClick?.(event);
          }
        },
      }
    : {};

  return (
    <article
      className={classes}
      aria-labelledby={ariaLabelledBy}
      aria-busy={loading || undefined}
      aria-disabled={disabled || undefined}
      {...interactiveProps}
    >
      {media}
      {children}
    </article>
  );
}

Card.propTypes = {
  variant: PropTypes.oneOf(['flight', 'hotel', 'cab', 'package', 'default']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  shadow: PropTypes.oneOf(['none', 'sm', 'md', 'lg']),
  border: PropTypes.bool,
  hover: PropTypes.bool,
  clickable: PropTypes.bool,
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  className: PropTypes.string,
  ariaLabelledBy: PropTypes.string,
  media: PropTypes.node,
  onClick: PropTypes.func,
  children: PropTypes.node,
};
