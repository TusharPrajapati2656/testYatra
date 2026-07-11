import { Heart, Share2, Star, MapPin, ArrowRight } from "lucide-react";
import { STAT_VISUALS, TAG_ICONS } from "./icon-maps";
import { formatINR } from "../utils/formatCurrency";
import "./DestinationCard.css";

/**
 * DestinationCard.jsx
 * ------------------------------------------------------------------
 * Presentational-only component: receives a fully-formed destination
 * object and renders it. It has no knowledge of where the data came
 * from (static array, REST call, CMS) — see data/destinations.data.js.
 *
 * Note: `name` renders as an <h3>, assuming this card sits inside a
 * page that already has its own <h1>/<h2>. Bump the heading level at
 * the call site if the card is used in a different document outline.
 *
 * @param {Object} props
 * @param {import("../data/destinations.data").Destination} props.destination
 * @param {(id: string) => void} [props.onViewDetails]
 * @param {(id: string) => void} [props.onToggleWishlist]
 * @param {(id: string) => void} [props.onShare]
 */
export default function DestinationCard({
  destination,
  onViewDetails,
  onToggleWishlist,
  onShare,
}) {
  const {
    id,
    name,
    country,
    description,
    imageUrl,
    imageAlt,
    badgeLabel,
    rating,
    ratingLabel,
    travelerCount,
    travelerNote,
    avatars,
    stats,
    priceCurrent,
    priceOriginal,
    discountPercent,
    tags,
  } = destination;

  return (
    <article className="dc-card">
      {/* ---------------------------------------------------------- */}
      {/* Media                                                      */}
      {/* ---------------------------------------------------------- */}
      <div className="dc-media">
        <img
          src={imageUrl}
          alt={imageAlt}
          className="dc-media__image"
          loading="lazy"
        />
        {/* Legibility gradient over the photo */}
        <div className="dc-media__overlay" aria-hidden="true" />

        {/* Best seller / trending ribbon */}
        {badgeLabel && (
          <span className="dc-badge">
            <Star className="dc-badge__icon" aria-hidden="true" />
            {badgeLabel}
          </span>
        )}

        {/* Wishlist + share actions */}
        <div className="dc-actions">
          <button
            type="button"
            onClick={() => onToggleWishlist?.(id)}
            aria-label={`Save ${name} to wishlist`}
            className="dc-icon-btn"
          >
            <Heart className="dc-icon-btn__icon" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onShare?.(id)}
            aria-label={`Share ${name}`}
            className="dc-icon-btn"
          >
            <Share2 className="dc-icon-btn__icon" aria-hidden="true" />
          </button>
        </div>

        {/* Destination name + description */}
        <div className="dc-heading">
          <h3 className="dc-heading__name">{name}</h3>
          <p className="dc-heading__location">
            <MapPin className="dc-heading__pin" aria-hidden="true" />
            {country}
          </p>
          <p className="dc-heading__description">{description}</p>
        </div>

        {/* Decorative wave separating photo from card body */}
        <svg
          className="dc-wave"
          viewBox="0 0 400 40"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,40 L0,26 C120,4 260,4 400,22 L400,40 Z"
            fill="currentColor"
          />
        </svg>

        {/* Rating badge */}
        <div className="dc-rating">
          <Star className="dc-rating__star" aria-hidden="true" />
          <div className="dc-rating__text">
            <p className="dc-rating__score">{rating.toFixed(1)}</p>
            <p className="dc-rating__label">{ratingLabel}</p>
          </div>
        </div>

        {/* Traveler avatar stack */}
        <div className="dc-avatars">
          <div className="dc-avatars__list">
            {avatars.map((avatar) => (
              <img
                key={avatar.id}
                src={avatar.imageUrl}
                alt={avatar.alt}
                className="dc-avatars__avatar"
              />
            ))}
          </div>
          <div className="dc-avatars__text">
            <p className="dc-avatars__count">{travelerCount} happy travelers</p>
            <p className="dc-avatars__note">{travelerNote}</p>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------- */}
      {/* Body                                                       */}
      {/* ---------------------------------------------------------- */}
      <div className="dc-body">
        {/* Quick stats — CSS grid keeps all 4 tiles aligned to a shared baseline */}
        <ul className="dc-stats">
          {stats.map((stat) => {
            const visual = STAT_VISUALS[stat.key];
            const StatIcon = visual.icon;
            return (
              <li key={stat.key} className="dc-stat">
                <span className={`dc-stat__icon ${visual.modifierClass}`}>
                  <StatIcon aria-hidden="true" />
                </span>
                <span className="dc-stat__text">
                  <p className="dc-stat__label">{stat.label}</p>
                  <p className="dc-stat__sublabel">{stat.subLabel}</p>
                </span>
              </li>
            );
          })}
        </ul>

        <hr className="dc-divider" />

        {/* Price + CTA */}
        <div className="dc-price-row">
          <div className="dc-price">
            <p className="dc-price__eyebrow">Starting from</p>
            <div className="dc-price__amounts">
              <span className="dc-price__current">
                {formatINR(priceCurrent)}
              </span>
              <span className="dc-price__original">
                {formatINR(priceOriginal)}
              </span>
              <span className="dc-price__discount">{discountPercent}% OFF</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onViewDetails?.(id)}
            className="dc-cta"
          >
            View Details
            <ArrowRight className="dc-cta__icon" aria-hidden="true" />
          </button>
        </div>

        {/* Amenity tags */}
        <ul className="dc-tags">
          {tags.map((tag) => {
            const TagIcon = TAG_ICONS[tag.key];
            return (
              <li key={tag.key} className="dc-tag">
                <TagIcon className="dc-tag__icon" aria-hidden="true" />
                {tag.label}
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
