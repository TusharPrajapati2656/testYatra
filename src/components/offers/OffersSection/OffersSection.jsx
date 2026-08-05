import React, { useCallback, useEffect, useState } from "react";
import { CATEGORIES } from "../data/offers";
import { usePromos } from "../../../hooks/usePromos";
import { useOffersSlider } from "../hooks/useOffersSlider";
import OfferCard from "./OfferCard/OfferCard";
import "./OffersSection.css";

/**
 * Premium Flight & Travel Offers Section with seamless infinite carousel.
 * Rapid next/prev clicks are gated so the track never empties or jumps.
 */
export default function OffersSection() {
  const offersData = usePromos();
  const {
    activeTab,
    setActiveTab,
    currentIndex,
    setCurrentIndex,
    isTransitioning,
    extendedOffers,
    realOffersCount,
    handleNext,
    handlePrev,
    setIsPaused,
    onTransitionEnd,
    normalizedIndex,
    touchHandlers,
  } = useOffersSlider(offersData, 4500);

  // Responsive step size – recalculate on resize
  const [stepPercent, setStepPercent] = useState(25);

  const updateStep = useCallback(() => {
    const width = window.innerWidth;
    if (width <= 580) setStepPercent(100);
    else if (width <= 850) setStepPercent(50);
    else if (width <= 1200) setStepPercent(100 / 3);
    else setStepPercent(25);
  }, []);

  useEffect(() => {
    updateStep();
    window.addEventListener("resize", updateStep);
    return () => window.removeEventListener("resize", updateStep);
  }, [updateStep]);

  const trackStyle = {
    transform: `translateX(-${currentIndex * stepPercent}%)`,
    transition: isTransitioning
      ? "transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)"
      : "none",
  };

  return (
    <section className="offers-section" aria-label="Special Travel Offers">
      <header className="offers-section__header">
        <div className="offers-section__header-text">
          <span className="offers-section__tagline">EXCLUSIVE DEALS</span>
          <h2 className="offers-section__title">Unmissable Offers For You</h2>
          <p className="offers-section__subtitle">
            Book premium airlines, luxury stays, and seamless transit visa cards
            at unmatched rates.
          </p>
        </div>
      </header>

      <div className="offer-section__slider">
        <nav
          className="offers-section__tabs-nav"
          aria-label="Filter offers by category"
        >
          <ul className="offers-section__tabs-list" role="tablist">
            {CATEGORIES.map((tab) => (
              <li key={tab.id} className="offers-section__tabs-item" role="presentation">
                <button
                  className={`offers-section__tab-btn ${
                    activeTab === tab.id ? "is-active" : ""
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                  aria-selected={activeTab === tab.id}
                  role="tab"
                  type="button"
                >
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {realOffersCount > 1 && (
          <div className="offers-section__controls">
            <button
              onClick={handlePrev}
              className="offers-section__arrow offers-section__arrow--prev"
              aria-label="Previous offers"
              type="button"
            >
              &#10094;
            </button>
            <button
              onClick={handleNext}
              className="offers-section__arrow offers-section__arrow--next"
              aria-label="Next offers"
              type="button"
            >
              &#10095;
            </button>
          </div>
        )}
      </div>

      <div
        className="offers-section__slider-wrapper"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        {...touchHandlers}
      >
        {extendedOffers.length > 0 ? (
          <div
            className="offers-section__slider-track"
            style={trackStyle}
            onTransitionEnd={onTransitionEnd}
          >
            {extendedOffers.map((offer, index) => (
              <div
                key={`${offer.id}-pos-${index}`}
                className="offers-section__slide"
              >
                <OfferCard offer={offer} />
              </div>
            ))}
          </div>
        ) : (
          <div className="offers-section__empty-state">
            <p>
              No special offers found in this category. Stay tuned for exciting
              upcoming deals!
            </p>
          </div>
        )}
      </div>

      {realOffersCount > 1 && (
        <div className="offers-section__pagination" aria-hidden="true">
          {Array.from({ length: realOffersCount }).map((_, index) => (
            <button
              key={index}
              type="button"
              className={`offers-section__dot ${
                normalizedIndex === index ? "is-active" : ""
              }`}
              onClick={() => {
                setIsPaused(false);
                setCurrentIndex(index);
              }}
              aria-label={`Go to offer ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
