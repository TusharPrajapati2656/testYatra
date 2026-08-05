import React from "react";
import { CATEGORIES } from "../data/offers";
import { usePromos } from "../../../hooks/usePromos";
import { useOffersSlider } from "../hooks/useOffersSlider";
import OfferCard from "./OfferCard/OfferCard";
import "./OffersSection.css";

/**
 * Modern Clean Responsive Offers Section Carousel.
 * Supports 4 cards (desktop), 3 & 2 cards (tablets), 1 card (mobile).
 */
export default function OffersSection() {
  const offersData = usePromos();
  const {
    activeTab,
    setActiveTab,
    pageIndex,
    setPageIndex,
    totalPages,
    filteredOffers,
    realOffersCount,
    handleNext,
    handlePrev,
    setIsPaused,
    touchHandlers,
  } = useOffersSlider(offersData, 5000);

  // Smooth slide translation style by page index
  const trackStyle = {
    transform: `translateX(-${pageIndex * 100}%)`,
    transition: "transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)",
  };

  return (
    <section id="offers" className="offers-section" aria-label="Special Travel Offers">
      <div className="offers-section__container">
        
        {/* Header Title Section */}
        <header className="offers-section__header">
          <div className="offers-section__header-text">
            <h2 className="offers-section__title">Offers For You</h2>
          </div>
        </header>

        {/* Categories Tab Filters */}
        <nav className="offers-section__tabs-nav" aria-label="Filter offers by category">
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

        {/* Carousel Container with Vertically Centered Side Arrows */}
        <div className="offers-section__slider-wrapper">
          {totalPages > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                className="offers-section__arrow offers-section__arrow--prev"
                aria-label="Previous offers"
              >
                &#10094;
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="offers-section__arrow offers-section__arrow--next"
                aria-label="Next offers"
              >
                &#10095;
              </button>
            </>
          )}

          <div
            className="offers-section__slider-inner"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            {...touchHandlers}
          >
            {filteredOffers.length > 0 ? (
              <div className="offers-section__slider-track" style={trackStyle}>
                {filteredOffers.map((offer) => (
                  <div key={offer.id} className="offers-section__slide">
                    <OfferCard offer={offer} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="offers-section__empty-state">
                <p>No special offers found in this category. Stay tuned for exciting upcoming deals!</p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Pagination Dots */}
        {totalPages > 1 && (
          <div className="offers-section__pagination" aria-label="Carousel Pagination">
            {Array.from({ length: totalPages }).map((_, index) => (
              <span
                key={index}
                className={`offers-section__dot ${
                  pageIndex === index ? "is-active" : ""
                }`}
                onClick={() => {
                  setIsPaused(false);
                  setPageIndex(index);
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

