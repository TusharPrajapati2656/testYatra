import React from "react";
import { CATEGORIES } from "../data/offers";
import { usePromos } from "../../../hooks/usePromos";
import { useOffersSlider } from "../hooks/useOffersSlider";
import OfferCard from "./OfferCard/OfferCard";
import "./OffersSection.css";

/**
 * Premium Flight & Travel Offers Section Module with seamless looping.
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
    touchHandlers,
  } = useOffersSlider(offersData, 4500);

  // Determine slide step multipliers dynamically based on the CSS media layout definitions
  const getTranslationPercentage = () => {
    const width = window.innerWidth;
    if (width <= 580) return currentIndex * 100; // 1 Card view
    if (width <= 1100) return currentIndex * 50; // 2 Card view
    return currentIndex * (100 / 3); // 3 Card view
  };

  const trackStyle = {
    transform: `translateX(-${getTranslationPercentage()}%)`,
    transition: isTransitioning
      ? "transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)"
      : "none",
  };

  // Maps true index highlights back to simple pagination dot indicators
  const normalizedDotIndex =
    realOffersCount > 0 ? currentIndex % realOffersCount : 0;

  return (
    <section className="offers-section" aria-label="Special Travel Offers">
      <div className="offers-section__container">
        {/* Header Title Section */}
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

        {/* Categories Tab Filters */}
        <div className="offer-section__slider">
          <nav
            className="offers-section__tabs-nav"
            aria-label="Filter offers by category"
          >
            <ul className="offers-section__tabs-list">
              {CATEGORIES.map((tab) => (
                <li key={tab.id} className="offers-section__tabs-item">
                  <button
                    className={`offers-section__tab-btn ${
                      activeTab === tab.id ? "is-active" : ""
                    }`}
                    onClick={() => setActiveTab(tab.id)}
                    aria-selected={activeTab === tab.id}
                    role="tab"
                  >
                    {tab.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          {/* Navigation Controls */}
          {realOffersCount > 1 && (
            <div className="offers-section__controls">
              <button
                onClick={handlePrev}
                className="offers-section__arrow offers-section__arrow--prev"
                aria-label="Previous offers"
              >
                &#10094;
              </button>
              <button
                onClick={handleNext}
                className="offers-section__arrow offers-section__arrow--next"
                aria-label="Next offers"
              >
                &#10095;
              </button>
            </div>
          )}
        </div>

        {/* Carousel Container */}
        <div
          className="offers-section__slider-wrapper"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          {...touchHandlers}
        >
          {extendedOffers.length > 0 ? (
            <div className="offers-section__slider-track" style={trackStyle}>
              {extendedOffers.map((offer, index) => (
                /* Append index mapping to clone primary keys uniquely */
                <div
                  key={`${offer.id}-clone-${index}`}
                  className="offers-section__slide"
                >
                  <OfferCard offer={offer} />
                </div>
              ))}
            </div>
          ) : (
            <div className="offers-section__empty-state">
              <p>
                No special offers found in this category. Stay tuned for
                exciting upcoming deals!
              </p>
            </div>
          )}
        </div>

        {/* Bottom Pagination Dots */}
        {realOffersCount > 1 && (
          <div className="offers-section__pagination" aria-hidden="true">
            {Array.from({ length: realOffersCount }).map((_, index) => (
              <span
                key={index}
                className={`offers-section__dot ${
                  normalizedDotIndex === index ? "is-active" : ""
                }`}
                onClick={() => {
                  setIsPaused(false);
                  setCurrentIndex(index);
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
