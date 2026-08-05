import { useCallback, useEffect, useRef, useState } from "react";
import "./PopularSuggestions.css";

/**
 * Shared pill / card popular destinations row.
 * Pill mode: variant="pill" (default)
 * Hotel cards (icon + title + subtitle): variant="card"
 *
 * Supports collapsible expand/collapse toggle button with chevron icon,
 * with smooth CSS transition for both expanding and closing inline to the right.
 */
export default function PopularSuggestions({
  items = [],
  label = "Popular",
  onSelect,
  onExpandedChange,
  getKey = (item, index) => index,
  getLabel,
  getSubtitle,
  getIcon,
  variant = "pill",
  rowClassName,
  innerClassName,
  labelClassName,
  itemClassName,
  scrollStep = 280,
  showExpandToggle = true,
  initialExpanded = false,
}) {
  const isCard = variant === "card";
  const listRef = useRef(null);

  const [isExpanded, setIsExpanded] = useState(initialExpanded);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Notify parent whenever expanded state changes
  useEffect(() => {
    onExpandedChange?.(isExpanded);
  }, [isExpanded, onExpandedChange]);

  const resolvedRowClass =
    rowClassName ??
    (isCard ? "ps-popular ps-popular--card" : "common-popular-row");
  const resolvedLabelClass = labelClassName ?? "common-section-label";
  const resolvedItemClass =
    itemClassName ?? (isCard ? "ps-popular__card" : "common-popular-btn");

  const updateScrollState = useCallback(() => {
    const el = listRef.current;
    if (!el) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    const maxScroll = el.scrollWidth - el.clientWidth;
    const left = el.scrollLeft;
    // 1px tolerance for sub-pixel rounding
    setCanScrollLeft(left > 1);
    setCanScrollRight(maxScroll > 1 && left < maxScroll - 1);
  }, []);

  useEffect(() => {
    if (!isCard) return undefined;

    const el = listRef.current;
    if (!el) return undefined;

    updateScrollState();
    const t1 = setTimeout(updateScrollState, 50);
    const t2 = setTimeout(updateScrollState, 200);

    el.addEventListener("scroll", updateScrollState, { passive: true });

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateScrollState)
        : null;
    ro?.observe(el);

    const images = el.querySelectorAll("img");
    images.forEach((img) => {
      if (!img.complete) img.addEventListener("load", updateScrollState);
    });

    window.addEventListener("resize", updateScrollState);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      el.removeEventListener("scroll", updateScrollState);
      ro?.disconnect();
      images.forEach((img) =>
        img.removeEventListener("load", updateScrollState),
      );
      window.removeEventListener("resize", updateScrollState);
    };
  }, [isCard, items, updateScrollState]);

  const scrollByDir = (dir) => {
    const el = listRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * scrollStep, behavior: "smooth" });
  };

  const cards = items.map((item, index) => {
    const title = getLabel?.(item) ?? String(item);
    const subtitle = getSubtitle?.(item);
    const iconSrc = getIcon?.(item);

    return (
      <button
        key={getKey(item, index)}
        type="button"
        className={resolvedItemClass}
        onClick={() => onSelect?.(item)}
      >
        {isCard ? (
          <>
            {iconSrc ? (
              <span className="ps-popular__icon" aria-hidden="true">
                <img src={iconSrc} alt="" loading="lazy" />
              </span>
            ) : null}
            <span className="ps-popular__text">
              <span className="ps-popular__title">{title}</span>
              {subtitle ? (
                <span className="ps-popular__subtitle">{subtitle}</span>
              ) : null}
            </span>
          </>
        ) : (
          title
        )}
      </button>
    );
  });

  const content = (
    <div className="ps-popular__inline-row">
      <div className="ps-popular__header">
        {label ? <span className={resolvedLabelClass}>{label}</span> : null}

        {showExpandToggle && (
          <button
            type="button"
            className="ps-popular__toggle-btn"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? "Collapse section" : "Expand section"}
          >
            <i
              className={`bi bi-chevron-${isExpanded ? "left" : "right"}`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {isCard ? (
        <div
          className={`ps-popular__track ${!isExpanded ? "ps-popular__track--collapsed" : ""}`.trim()}
        >
          <div className="ps-popular__list" ref={listRef}>
            {cards}
          </div>
        </div>
      ) : (
        <div
          className={`ps-popular__list ${!isExpanded ? "ps-popular__list--collapsed" : ""}`.trim()}
        >
          {cards}
        </div>
      )}
    </div>
  );

  return (
    <div
      className={`${resolvedRowClass} ${!isExpanded ? "ps-popular--collapsed" : ""}`.trim()}
    >
      {innerClassName ? (
        <div className={innerClassName}>{content}</div>
      ) : (
        content
      )}
    </div>
  );
}
