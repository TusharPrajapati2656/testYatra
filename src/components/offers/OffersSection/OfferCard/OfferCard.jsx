import React, { useState } from "react";
import PropTypes from "prop-types";
import "./OfferCard.css";

/**
 * Clean & Sleek Offer Card matching the latest design.
 */
export default function OfferCard({ offer }) {
  const {
    bannerImage,
    title,
    description,
    couponCode,
    validity,
    badge,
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
      {/* Top Banner Image with Glass/Pill Badge */}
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
      </div>

      {/* Card Content Body */}
      <div className="offer-card__content">
        <h3 className="offer-card__title" id={`title-${offer.id}`}>
          {title}
        </h3>
        <p className="offer-card__desc">{description}</p>

        {/* Light Dashed Coupon Box */}
        <div className="offer-card__coupon-box">
          <div className="offer-card__coupon-left">
            <span className="offer-card__coupon-label">COUPON CODE</span>
            <span className="offer-card__coupon-code">{couponCode}</span>
          </div>
          <button
            onClick={handleCopyCode}
            className={`offer-card__copy-btn ${copied ? "is-copied" : ""}`}
            aria-label={`Copy coupon code ${couponCode}`}
          >
            {copied ? "Copied!" : "Copy Code"}
          </button>
        </div>

        {/* Bottom Metadata Row: Calendar Validity & T&C Apply */}
        <div className="offer-card__footer">
          <div className="offer-card__validity">
            <span className="offer-card__cal-emoji">🗓️</span>
            <span className="offer-card__validity-text">{validity}</span>
          </div>
          <a
            href={detailsUrl}
            className="offer-card__tc-link"
            aria-label={`View terms and details for ${title}`}
          >
            T&amp;C Apply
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
    bannerImage: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    couponCode: PropTypes.string.isRequired,
    validity: PropTypes.string.isRequired,
    badge: PropTypes.string,
    detailsUrl: PropTypes.string.isRequired,
  }).isRequired,
};
