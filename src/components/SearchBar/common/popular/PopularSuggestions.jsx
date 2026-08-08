import React, { useEffect, useRef, useState } from "react";
import "./PopularSuggestions.css";

/**
 * PopularSuggestions – renders a "Popular" dropdown trigger button.
 * When clicked, a panel drops down/opens side-by-side showing all items in slow-motion auto-sliding.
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
  position = "side",
  maxItems = 8,
}) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const wrapperRef = useRef(null);
  const listRef = useRef(null);
  const isHoveredRef = useRef(false);
  const isCard = variant === "card";

  // Double items so scrollWidth > clientWidth is guaranteed for smooth auto-sliding
  const sourceItems = items.slice(0, maxItems);
  const displayItems =
    sourceItems.length > 0
      ? [...sourceItems, ...sourceItems]
      : [];

  // Continuous auto-sliding transition loop
  useEffect(() => {
    if (!isOpen) return;
    const el = listRef.current;
    if (!el) return;

    let animId;
    let lastTime = performance.now();
    const speedPixelsPerSec = 55;

    const step = (now) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      if (!isHoveredRef.current && el) {
        const maxScroll = el.scrollWidth - el.clientWidth;
        if (maxScroll > 0) {
          // Restart from starting card (scrollLeft = 0) after reaching the last card
          if (el.scrollLeft >= maxScroll - 2) {
            el.scrollLeft = 0;
          } else {
            el.scrollLeft += speedPixelsPerSec * delta;
          }
        }
      }
      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [isOpen, sourceItems.length]);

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
        <div
          className={`psd-panel ${position === "side" ? "psd-panel--side" : ""}`}
          role="listbox"
          aria-label={label}
        >
          <div
            className="psd-panel-list"
            ref={listRef}
            onMouseEnter={() => {
              isHoveredRef.current = true;
            }}
            onMouseLeave={() => {
              isHoveredRef.current = false;
            }}
          >
            {displayItems.map((item, index) => {
              const title = getLabel?.(item) ?? String(item);
              const subtitle = getSubtitle?.(item);
              const iconSrc = getIcon?.(item);

              return (
                <button
                  key={`${getKey(item, index)}-${index}`}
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
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}