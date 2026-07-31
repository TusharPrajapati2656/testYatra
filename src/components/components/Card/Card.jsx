import PropTypes from 'prop-types';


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
