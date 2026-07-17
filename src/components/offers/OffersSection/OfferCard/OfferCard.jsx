import React, { useState } from "react";
import PropTypes from "prop-types";
import "./OfferCard.css";

/**
 * Reusable premium Offer Card component.
 */
export default function OfferCard({ offer }) {
  const {
    brandLogo,
    bannerImage,
    title,
    description,
    couponCode,
    validity,
    badge,
    bookUrl,
    detailsUrl,
  } = offer;

  const [copied, setCopied] = useState(false);

  const handleCopyCode = async (e) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(couponCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <article className="offer-card" aria-labelledby={`title-${offer.id}`}>
      <div className="offer-card__media-wrapper">
        <img
          src={bannerImage}
          alt={title}
          className="offer-card__image"
          loading="lazy"
        />
        {badge && (
          <span className="offer-card__badge" role="status">
            {badge}
          </span>
        )}
        <div className="offer-card__brand-logo" aria-hidden="true">
          {brandLogo}
        </div>
      </div>

      <div className="offer-card__content">
        <h3 className="offer-card__title" id={`title-${offer.id}`}>
          {title}
        </h3>
        <p className="offer-card__desc">{description}</p>

        <div className="offer-card__coupon-container">
          <div className="offer-card__coupon-details">
            <span className="offer-card__coupon-label">COUPON CODE</span>
            <code className="offer-card__coupon-code">{couponCode}</code>
          </div>
          <button
            onClick={handleCopyCode}
            className={`offer-card__copy-btn ${copied ? "is-copied" : ""}`}
            aria-label={`Copy coupon code ${couponCode}`}
          >
            {copied ? "Copied!" : "Copy Code"}
          </button>
        </div>

        <p className="offer-card__validity">📅 {validity}</p>

        <div className="offer-card__actions">
          <a
            href={detailsUrl}
            className="offer-card__link-btn"
            aria-label={`View terms and details for ${title}`}
          >
            T&amp;C Apply
          </a>
          <a
            href={bookUrl}
            className="offer-card__primary-btn"
            aria-label={`Book now using offer ${title}`}
          >
            Book Now
          </a>
        </div>
      </div>
    </article>
  );
}

OfferCard.propTypes = {
  offer: PropTypes.shape({
    id: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    brandLogo: PropTypes.string.isRequired,
    bannerImage: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    couponCode: PropTypes.string.isRequired,
    validity: PropTypes.string.isRequired,
    badge: PropTypes.string,
    bookUrl: PropTypes.string.isRequired,
    detailsUrl: PropTypes.string.isRequired,
  }).isRequired,
};