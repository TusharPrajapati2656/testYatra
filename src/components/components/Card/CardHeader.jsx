import PropTypes from 'prop-types';

/**
 * CardHeader.jsx
 * -----------------------------------------------------------------------
 * Title/subtitle/logo + trailing meta (rating, reviews...) header slot.
 * Used by Hotel, Cab and Package cards; Flight/Destination cards render
 * their own header-equivalent (route/title-overlay) directly since that
 * markup doesn't fit this shape — composition over forcing a mismatch.
 */
export default function CardHeader({
  className = '',
  titleId,
  title,
  titleClassName = 'card__title',
  subtitle,
  subtitleClassName = 'card__subtitle',
  logo,
  meta,
  metaClassName = 'card__meta',
}) {
  return (
    <header className={`card__header ${className}`.trim()}>
      {logo && <div className="card__logo">{logo}</div>}

      <div className="card__title-block">
        <h3 id={titleId} className={titleClassName}>
          {title}
        </h3>
        {subtitle && <p className={subtitleClassName}>{subtitle}</p>}
      </div>

      {meta && <div className={metaClassName}>{meta}</div>}
    </header>
  );
}

CardHeader.propTypes = {
  className: PropTypes.string,
  titleId: PropTypes.string,
  title: PropTypes.node,
  titleClassName: PropTypes.string,
  subtitle: PropTypes.node,
  subtitleClassName: PropTypes.string,
  logo: PropTypes.node,
  meta: PropTypes.node,
  metaClassName: PropTypes.string,
};
