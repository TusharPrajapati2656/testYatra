import React, { useEffect, useRef, useState } from "react";
import "./PopularSuggestions.css";

/**
 * PopularSuggestions – renders a "Popular" dropdown trigger button.
 * When clicked, a panel drops down showing all items as rows.
 *
 * variant="pill"  → simple text rows
 * variant="card"  → icon + title + subtitle rows
 */
export default function PopularSuggestions({
  label = "Popular",
  items = [],
  getLabel,
  getSubtitle,
  getIcon,
  getKey = (item, index) => index,
  onSelect,
  variant = "pill",
  initialOpen = false,
}) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const wrapperRef = useRef(null);
  const isCard = variant === "card";

  // Close on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div className="psd-wrapper" ref={wrapperRef}>
      {/* Trigger button */}
      <button
        type="button"
        className={`psd-trigger ${isOpen ? "psd-trigger--open" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <i className="bi bi-lightning-charge-fill psd-trigger-icon" aria-hidden="true" />
        <span className="psd-trigger-label">{label}</span>
        <i
          className={`bi bi-chevron-${isOpen ? "up" : "down"} psd-trigger-chevron`}
          aria-hidden="true"
        />
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <div className="psd-panel" role="listbox" aria-label={label}>
          <div className="psd-panel-header">
            <i className="bi bi-fire psd-panel-header-icon" />
            Popular Routes
          </div>
          <div className="psd-panel-list">
            {items.map((item, index) => {
              const title = getLabel?.(item) ?? String(item);
              const subtitle = getSubtitle?.(item);
              const iconSrc = getIcon?.(item);

              return (
                <button
                  key={getKey(item, index)}
                  type="button"
                  className="psd-item"
                  role="option"
                  onClick={() => {
                    onSelect?.(item);
                    setIsOpen(false);
                  }}
                >
                  {isCard && iconSrc && (
                    <span className="psd-item-thumb" aria-hidden="true">
                      <img src={iconSrc} alt={title} loading="lazy" />
                    </span>
                  )}
                  <span className="psd-item-body">
                    <span className="psd-item-title">{title}</span>
                    {subtitle && (
                      <span className="psd-item-sub">{subtitle}</span>
                    )}
                  </span>
                  <i className="bi bi-arrow-right psd-item-arrow" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}