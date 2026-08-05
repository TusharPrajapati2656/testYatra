import PropTypes from "prop-types";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./HotelCard.css";

const TAX_RATE = 0.12;

/**
 * Compact premium landing card.
 * Essentials only: image · state · rating · price · % off · taxes / night
 * View Deal → /hotels/:code with sessionStorage + location.state for HotelDetail.
 */
export default function HotelCard({ hotel }) {
  const navigate = useNavigate();

  const hotelCode = String(hotel?.code || hotel?.id || "property");
  const name = hotel?.name || "Exclusive Luxury Resort";

  const displayState =
    hotel?.state || hotel?.location || hotel?.address || "Location available";

  const displayImage =
    hotel?.hotelImage ||
    hotel?.image ||
    hotel?.imageUrl ||
    "https://images.unsfplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80";

  const rating = Number(hotel?.rating ?? 4.5);

  const currency = hotel?.pricePerNight?.currency ?? "₹";

  const displayPrice = Number(
    hotel?.pricePerNight?.amount ??
      hotel?.price ??
      hotel?.rate ??
      hotel?.amount ??
      hotel?.basePrice ??
      0,
  );

  const originalPrice = Number(
    hotel?.originalPricePerNight?.amount ?? hotel?.originalPrice ?? 0,
  );

  const discountPercent = useMemo(() => {
    if (
      hotel?.priceOff != null &&
      hotel.priceOff !== "" &&
      hotel.priceOff !== 0
    ) {
      const n = Number(String(hotel.priceOff).replace("%", ""));
      if (Number.isFinite(n) && n > 0) return Math.round(n);
    }
    if (originalPrice > displayPrice && displayPrice > 0) {
      return Math.round(((originalPrice - displayPrice) / originalPrice) * 100);
    }
    return null;
  }, [hotel?.priceOff, originalPrice, displayPrice]);

  const displayTaxes = useMemo(() => {
    const explicit = Number(
      hotel?.taxes ?? hotel?.tax ?? hotel?.taxesAndFees ?? 0,
    );
    if (explicit > 0) return explicit;
    return displayPrice > 0 ? Math.round(displayPrice * TAX_RATE) : 0;
  }, [hotel, displayPrice]);

  const handleViewDeal = (e) => {
    e?.stopPropagation?.();

    const cityToken = displayState.includes(",")
      ? displayState
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .at(-1)
      : displayState;

    const normalizedHotel = {
      ...hotel,
      id: hotelCode,
      code: hotelCode,
      name,
      price: displayPrice,
      originalPrice: originalPrice > 0 ? originalPrice : undefined,
      taxes: displayTaxes,
      rating,
      ratingLabel: hotel?.ratingLabel,
      reviewCount: hotel?.reviewCount,
      state: displayState,
      location: displayState,
      address: displayState,
      city: cityToken,
      hotelImage: displayImage,
      image: displayImage,
      imageUrl: displayImage,
      pricePerNight: hotel?.pricePerNight ?? { amount: displayPrice, currency },
      originalPricePerNight:
        hotel?.originalPricePerNight ??
        (originalPrice > 0 ? { amount: originalPrice, currency } : undefined),
      discountPercent,
      amenities: hotel?.amenities ?? [],
      tags: hotel?.tags ?? [],
    };

    try {
      sessionStorage.setItem(
        `hotel-result:${hotelCode}`,
        JSON.stringify(normalizedHotel),
      );
    } catch (err) {
      console.warn("Could not cache hotel data:", err);
    }

    navigate(`/hotels/${hotelCode}`, {
      state: {
        hotel: normalizedHotel,
        city: cityToken,
        destination: cityToken,
        checkIn: "2026-06-01",
        checkInDate: "2026-06-01",
        checkOut: "2026-06-02", // +1 day → 1 night
        checkOutDate: "2026-06-02",
        nights: 1, // explicit
        rooms: 1,
        guests: 2,
        adults: 2,
      },
    });
  };

  return (
    <article
      className="premium-hotel-card"
      onClick={handleViewDeal}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleViewDeal(e);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`View deal for ${name}`}
    >
      <div className="premium-hotel-card__media">
        <img
          src={displayImage}
          alt={`${name} exterior`}
          className="premium-hotel-card__image"
          loading="lazy"
          decoding="async"
        />

        {discountPercent != null && discountPercent > 0 && (
          <span className="premium-hotel-card__badge">
            {discountPercent}% OFF
          </span>
        )}
      </div>

      <div className="premium-hotel-card__body">
        <div className="premium-hotel-card__info">
          <div className="premium-hotel-card__header-row">
            <h3 className="premium-hotel-card__title" title={name}>
              {name}
            </h3>

            <div className="premium-hotel-card__rating">
              <i className="bi bi-star-fill" aria-hidden="true" />
              <span>{rating.toFixed(1)}</span>
            </div>
          </div>

          <p className="premium-hotel-card__state">
            <i className="bi bi-geo-alt-fill" aria-hidden="true" />
            <span>{displayState}</span>
          </p>
        </div>

        <div className="premium-hotel-card__footer">
          <div className="premium-hotel-card__pricing">
            {originalPrice > displayPrice && (
              <span className="premium-hotel-card__original">
                {currency}
                {originalPrice.toLocaleString("en-IN")}
              </span>
            )}
            <div className="premium-hotel-card__price-row">
              <span className="premium-hotel-card__currency">{currency}</span>
              <span className="premium-hotel-card__amount">
                {displayPrice.toLocaleString("en-IN")}
              </span>
              <span className="premium-hotel-card__unit">/ night</span>
            </div>

            {displayTaxes > 0 && (
              <span className="premium-hotel-card__taxes">
                + {currency}
                {displayTaxes.toLocaleString("en-IN")} taxes / night
              </span>
            )}
          </div>

          <button
            type="button"
            className="premium-hotel-card__cta"
            onClick={handleViewDeal}
          >
            <span>View Deal</span>
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

HotelCard.propTypes = {
  hotel: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    code: PropTypes.string,
    name: PropTypes.string,
    hotelImage: PropTypes.string,
    image: PropTypes.string,
    imageUrl: PropTypes.string,
    state: PropTypes.string,
    location: PropTypes.string,
    address: PropTypes.string,
    rating: PropTypes.number,
    ratingLabel: PropTypes.string,
    reviewCount: PropTypes.number,
    pricePerNight: PropTypes.shape({
      amount: PropTypes.number,
      currency: PropTypes.string,
    }),
    originalPricePerNight: PropTypes.shape({
      amount: PropTypes.number,
      currency: PropTypes.string,
    }),
    price: PropTypes.number,
    originalPrice: PropTypes.number,
    rate: PropTypes.number,
    amount: PropTypes.number,
    basePrice: PropTypes.number,
    priceOff: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    taxes: PropTypes.number,
    tax: PropTypes.number,
    taxesAndFees: PropTypes.number,
    amenities: PropTypes.array,
    tags: PropTypes.array,
  }).isRequired,
};
