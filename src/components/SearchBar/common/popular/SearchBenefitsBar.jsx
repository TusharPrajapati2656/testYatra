import React, { useState } from "react";
import "./SearchBenefitsBar.css";

const DEFAULT_ITEMS = [
  {
    id: "confirm",
    icon: "bi-shield-check",
    tone: "blue",
    title: "Instant Confirmation",
    subtitle: "Instant booking confirmation",
  },
  {
    id: "pay",
    icon: "bi-credit-card",
    tone: "blue",
    title: "Flexible Payment",
    subtitle: "Pay online or at property",
  },
  {
    id: "cancel",
    icon: "bi-shield-fill-check",
    tone: "green",
    title: "Free Cancellation",
    subtitle: "Available on selected options",
  },
];

export default function SearchBenefitsBar({
  items = DEFAULT_ITEMS,
  className = "",
  initialVisible = false,
  showToggle = true,
  title = "Booking Benefits & Guarantees",
}) {
  const [isVisible, setIsVisible] = useState(initialVisible);

  return (
    <section
      className={`search-benefits ${!isVisible ? "search-benefits--collapsed" : ""} ${className}`.trim()}
      aria-label="Booking benefits"
    >
      {showToggle && (
        <div
          className="search-benefits__header"
          onClick={() => setIsVisible((prev) => !prev)}
        >
          <span className="search-benefits__header-title">
            <i className="bi bi-patch-check-fill" aria-hidden="true" />
            <span>{title}</span>
          </span>
          <button
            type="button"
            className="search-benefits__toggle-btn"
            aria-expanded={isVisible}
          >
            <span>{isVisible ? "Hide Benefits" : "Show Benefits"}</span>
            <i
              className={`bi bi-chevron-${isVisible ? "up" : "down"} search-benefits__chevron ${
                isVisible ? "is-active" : ""
              }`}
              aria-hidden="true"
            />
          </button>
        </div>
      )}

      <div className={`search-benefits__body ${isVisible ? "is-open" : "is-closed"}`}>
        <ul className="search-benefits__list">
          {items.map((item) => (
            <li key={item.id} className="search-benefits__item">
              <span
                className={`search-benefits__icon search-benefits__icon--${item.tone || "blue"}`}
                aria-hidden="true"
              >
                <i className={`bi ${item.icon}`} />
              </span>
              <span className="search-benefits__copy">
                <span className="search-benefits__title">{item.title}</span>
                <span className="search-benefits__subtitle">
                  {item.subtitle}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}