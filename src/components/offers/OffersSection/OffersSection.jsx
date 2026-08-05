import React from "react";
import { CATEGORIES } from "../data/offers";
import { usePromos } from "../../../hooks/usePromos";
import { useOffersSlider } from "../hooks/useOffersSlider";
import OfferCard from "./OfferCard/OfferCard";
import "./OffersSection.css";

/**
 * Premium travel offers section — responsive finite carousel.
 * Prev disabled on first slide, Next on last. Supports chevrons,
 * mouse drag, touch swipe, and wheel scroll.
 */
export default function OffersSection() {
  const offersData = usePromos();
  const {
    activeTab,
    setActiveTab,
    filteredOffers,
    totalItems,
    currentIndex,
    setCurrentIndex,
    maxIndex,
    isPrevDisabled,
    isNextDisabled,
    handlePrev,
    handleNext,
    setIsPaused,
    baseTranslateX,
    dragOffset,
    isDragging,
    slideFlexBasis,
    trackWidthPercent,
    trackRef,
    sliderHandlers,
  } = useOffersSlider(offersData);

  const trackStyle = {
    width: `${trackWidthPercent}%`,
    transform: `translateX(calc(${baseTranslateX}% + ${dragOffset}px))`,
    transition: isDragging
      ? "none"
      : "transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
  };

  return (
    <section className="offers-section" aria-label="Special Travel Offers">
      <header className="offers-section__header">
        <div className="offers-section__header-text">
          <span className="offers-section__tagline">EXCLUSIVE DEALS</span>
          <h2 className="offers-section__title">Unmissable Offers For You</h2>
          <p className="offers-section__subtitle">
            Book premium airlines, luxury stays, and seamless transit visa
            cards at unmatched rates.
          </p>
        </div>
      </header>

      <div className="offers-section__toolbar">
        <nav
          className="offers-section__tabs-nav"
          aria-label="Filter offers by category"
        >
          <ul className="offers-section__tabs-list" role="tablist">
            {CATEGORIES.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <li
                  key={tab.id}
                  className="offers-section__tabs-item"
                  role="presentation"
                >
                  <button
                    type="button"
                    role="tab"
                    className={`offers-section__tab-btn${isActive ? " is-active" : ""}`}
                    onClick={() => setActiveTab(tab.id)}
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                  >
                    {tab.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {totalItems > 0 && (
          <div className="offers-section__controls">
            <button
              type="button"
              onClick={handlePrev}
              disabled={isPrevDisabled}
              className={`offers-section__arrow offers-section__arrow--prev${
                isPrevDisabled ? " is-disabled" : ""
              }`}
              aria-label="Previous offers"
            >
              &#10094;
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={isNextDisabled}
              className={`offers-section__arrow offers-section__arrow--next${
                isNextDisabled ? " is-disabled" : ""
              }`}
              aria-label="Next offers"
            >
              &#10095;
            </button>
          </div>
        )}
      </div>

      <div
        className="offers-section__slider-wrapper"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => {
          setIsPaused(false);
          sliderHandlers.onMouseLeave?.();
        }}
        {...sliderHandlers}
      >
        {filteredOffers.length > 0 ? (
          <div
            ref={trackRef}
            className="offers-section__slider-track"
            style={trackStyle}
            role="list"
          >
            {filteredOffers.map((offer) => (
              <div
                key={offer.id}
                className="offers-section__slide"
                style={{ flex: `0 0 ${slideFlexBasis}` }}
                role="listitem"
              >
                <OfferCard offer={offer} />
              </div>
            ))}
          </div>
        ) : (
          <div className="offers-section__empty-state" role="status">
            <p>
              No special offers found in this category. Stay tuned for exciting
              upcoming deals!
            </p>
          </div>
        )}
      </div>

      {maxIndex > 0 && (
        <div
          className="offers-section__pagination"
          role="tablist"
          aria-label="Offer slides"
        >
          {Array.from({ length: maxIndex + 1 }).map((_, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              className={`offers-section__dot${
                currentIndex === index ? " is-active" : ""
              }`}
              onClick={() => setCurrentIndex(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-selected={currentIndex === index}
            />
          ))}
        </div>
      )}
    </section>
  );
}
