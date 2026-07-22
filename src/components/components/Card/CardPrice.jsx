import PropTypes from 'prop-types';

/**
 * CardPrice.jsx
 * -----------------------------------------------------------------------
 * Price / oldPrice / discount / suffix block, structurally identical
 * across Hotel, Cab, Destination and Package cards (verified property-by-
 * property against the original stylesheets before being centralized —
 * only color/typography differ, which stay in the variant's --card-*
 * tokens, not hardcoded here).
 */
export default function CardPrice({
  className = '',
  label,
  labelClassName = 'card__price-label',
  price,
  priceClassName = 'card__price',
  oldPrice,
  oldPriceClassName = 'card__old-price',
  discount,
  discountClassName = 'card__discount',
  currency = '',
  suffix,
  suffixClassName = 'card__price-suffix',
}) {
  const formatValue = (value) => (typeof value === 'number' ? `${currency}${value.toLocaleString('en-IN')}` : value);

  return (
    <div className={`card__price-block ${className}`.trim()}>
      {label && <span className={labelClassName}>{label}</span>}
      {oldPrice != null && <span className={oldPriceClassName}>{formatValue(oldPrice)}</span>}
      <span className={priceClassName}>
        {formatValue(price)}
        {discount != null && <span className={discountClassName}>{discount}% off</span>}
      </span>
      {suffix && <span className={suffixClassName}>{suffix}</span>}
    </div>
  );
}

CardPrice.propTypes = {
  className: PropTypes.string,
  label: PropTypes.node,
  labelClassName: PropTypes.string,
  price: PropTypes.oneOfType([PropTypes.number, PropTypes.node]),
  priceClassName: PropTypes.string,
  oldPrice: PropTypes.oneOfType([PropTypes.number, PropTypes.node]),
  oldPriceClassName: PropTypes.string,
  discount: PropTypes.number,
  discountClassName: PropTypes.string,
  currency: PropTypes.string,
  suffix: PropTypes.node,
  suffixClassName: PropTypes.string,
};
