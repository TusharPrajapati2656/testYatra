import { useCallback, useRef, useEffect } from "react";
import { money } from "../../../shared/bookingData";
import { useBodyScrollLock } from "../hooks/useBodyScrollLock";
import { useEscapeKey } from "../hooks/useEscapeKey";

const LOCATION_OPTIONS = [
  "City Center",
  "Airport Zone",
  "Beachfront / Marine Drive",
  "Business District",
  "Suburbs",
];

const VIEW_OPTIONS = ["City View", "Sea View", "Pool View", "Garden View"];

const ROOM_AMENITY_OPTIONS = [
  "King Bed",
  "Balcony",
  "Jacuzzi",
  "Bathtub",
  "Mini Bar",
];

const CHAIN_OPTIONS = [
  "Taj Hotels",
  "Marriott",
  "Hyatt",
  "Radisson",
  "Lemon Tree",
  "Independent / Boutique",
];

const AMENITY_OPTIONS = [
  "Free Wi-Fi",
  "Swimming Pool",
  "Breakfast Included",
  "Gym / Fitness Center",
  "Spa & Wellness",
  "Restaurant",
];

const DEAL_OPTIONS = [
  "Free Breakfast Deal",
  "Member Discount 15%",
  "Pay @ Hotel Available",
  "Zero Cancellation Fee",
];

const FLEX_OPTIONS = [
  "24-Hour Check-In",
  "Early Check-In",
  "Late Check-Out",
];

const RATING_OPTIONS = [
  { label: "5 Star", value: 5 },
  { label: "4 Star", value: 4 },
  { label: "3 Star", value: 3 },
  { label: "All Ratings", value: "all" },
];

/**
 * Hotel filter panel.
 *
 * Desktop (≥992px): static sidebar in document flow.
 * Tablet/Mobile (<992px): full-height left slide-in drawer controlled by `isOpen`.
 *
 * Filter state is owned by the parent — this component is controlled UI only.
 */
export default function HotelFilters({
  searchQuery,
  setSearchQuery,
  maxPrice,
  setMaxPrice,
  selectedRatings = ["all"],
  setSelectedRatings,
  selectedLocations,
  setSelectedLocations,
  selectedViews,
  setSelectedViews,
  selectedRoomAmenities,
  setSelectedRoomAmenities,
  selectedChains,
  setSelectedChains,
  selectedAmenities,
  setSelectedAmenities,
  selectedDeals,
  setSelectedDeals,
  selectedFlex,
  setSelectedFlex,
  onReset,
  onScrollToTop,
  isOpen = false,
  onClose,
}) {
  const drawerRef = useRef(null);
  const closeBtnRef = useRef(null);

  const handleClose = useCallback(() => {
    onClose?.();
  }, [onClose]);

  // Mobile drawer behaviours — no-ops on desktop because isOpen stays false
  useBodyScrollLock(isOpen);
  useEscapeKey(handleClose, isOpen);

  // Focus close button when drawer opens (a11y)
  useEffect(() => {
    if (isOpen) {
      closeBtnRef.current?.focus();
    }
  }, [isOpen]);

  const toggleArrayFilter = (setter, item) => {
    setter((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item],
    );
  };

  const handleRatingChange = (val) => {
    if (val === "all") {
      setSelectedRatings(["all"]);
      return;
    }

    setSelectedRatings((prev = []) => {
      const withoutAll = prev.filter((r) => r !== "all");
      const exists = withoutAll.includes(val);
      const next = exists
        ? withoutAll.filter((r) => r !== val)
        : [...withoutAll, val];

      return next.length === 0 ? ["all"] : next;
    });
  };

  // Build active filter chips array for top section
  const activeChips = [];

  if (searchQuery && searchQuery.trim()) {
    activeChips.push({
      id: "search",
      label: `Search: "${searchQuery}"`,
      onRemove: () => setSearchQuery(""),
    });
  }

  if (maxPrice < 50000) {
    activeChips.push({
      id: "price",
      label: `Max ${money(maxPrice)}`,
      onRemove: () => setMaxPrice(50000),
    });
  }

  if (selectedRatings.length > 0 && !selectedRatings.includes("all")) {
    selectedRatings.forEach((val) => {
      const opt = RATING_OPTIONS.find((r) => r.value === val);
      activeChips.push({
        id: `rating-${val}`,
        label: opt ? opt.label : `${val} Star`,
        onRemove: () => handleRatingChange(val),
      });
    });
  }

  selectedLocations.forEach((loc) => {
    activeChips.push({
      id: `loc-${loc}`,
      label: loc,
      onRemove: () => toggleArrayFilter(setSelectedLocations, loc),
    });
  });

  selectedViews.forEach((view) => {
    activeChips.push({
      id: `view-${view}`,
      label: view,
      onRemove: () => toggleArrayFilter(setSelectedViews, view),
    });
  });

  selectedRoomAmenities.forEach((ram) => {
    activeChips.push({
      id: `ram-${ram}`,
      label: ram,
      onRemove: () => toggleArrayFilter(setSelectedRoomAmenities, ram),
    });
  });

  selectedChains.forEach((chain) => {
    activeChips.push({
      id: `chain-${chain}`,
      label: chain,
      onRemove: () => toggleArrayFilter(setSelectedChains, chain),
    });
  });

  selectedAmenities.forEach((amenity) => {
    activeChips.push({
      id: `amenity-${amenity}`,
      label: amenity,
      onRemove: () => toggleArrayFilter(setSelectedAmenities, amenity),
    });
  });

  selectedDeals.forEach((deal) => {
    activeChips.push({
      id: `deal-${deal}`,
      label: deal,
      onRemove: () => toggleArrayFilter(setSelectedDeals, deal),
    });
  });

  selectedFlex.forEach((flex) => {
    activeChips.push({
      id: `flex-${flex}`,
      label: flex,
      onRemove: () => toggleArrayFilter(setSelectedFlex, flex),
    });
  });

  return (
    <>
      <div
        className={`hsb-filters-backdrop${isOpen ? " is-visible" : ""}`}
        onClick={handleClose}
        aria-hidden={!isOpen}
      />

      <aside
        ref={drawerRef}
        className={`hsb-filters${isOpen ? " hsb-filters-open" : ""}`}
        role={isOpen ? "dialog" : undefined}
        aria-modal={isOpen ? "true" : undefined}
        aria-label="Hotel filters"
        id="hotel-filters-panel"
      >
        <div className="hsb-filter-head">
          <h3>Filters</h3>
          <div className="hsb-filter-head-actions">
            {/* <button
              type="button"
              className="hsb-filter-clear-btn"
              onClick={onReset}
            >
              Clear all
            </button> */}
            <button
              ref={closeBtnRef}
              type="button"
              className="hsb-filter-close-btn"
              onClick={handleClose}
              aria-label="Close filters"
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="hsb-filters-body">
          {activeChips.length > 0 && (
            <section className="hsb-applied-filters-section">
              <div className="hsb-applied-filters-head">
                <span className="hsb-applied-filters-title">
                  <i className="bi bi-funnel-fill" aria-hidden="true" />
                  <span>Active Filters</span>
                  <span className="hsb-applied-filters-count">
                    {activeChips.length}
                  </span>
                </span>
                <button
                  type="button"
                  className="hsb-applied-clear-all"
                  onClick={onReset}
                >
                  Clear all
                </button>
              </div>
              <div className="hsb-applied-chips">
                {activeChips.map((chip) => (
                  <span key={chip.id} className="hsb-applied-chip">
                    <span>{chip.label}</span>
                    <button
                      type="button"
                      className="hsb-applied-chip-remove"
                      onClick={chip.onRemove}
                      aria-label={`Remove filter ${chip.label}`}
                    >
                      <i className="bi bi-x" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            </section>
          )}

          <section className="hsb-filter-group">
            <h4>Search Hotel</h4>
            <div className="hsb-filter-search-box">
              <i className="bi bi-search" aria-hidden="true" />
              <input
                type="text"
                placeholder="Hotel name or landmark..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </section>

          <section className="hsb-filter-group">
            <h4>Price per Room/Night</h4>
            <input
              className="sb-range"
              type="range"
              min="1000"
              max="50000"
              step="500"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              aria-valuemin={1000}
              aria-valuemax={50000}
              aria-valuenow={maxPrice}
            />
            <div className="sb-price-range">
              <span>{money(1000)}</span>
              <b>Up to {money(maxPrice)}</b>
            </div>
          </section>

          <section className="hsb-filter-group">
            <h4>User Rating</h4>
            {RATING_OPTIONS.map((rating) => (
              <label key={rating.value} className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={
                    rating.value === "all"
                      ? selectedRatings.includes("all")
                      : selectedRatings.includes(rating.value)
                  }
                  onChange={() => handleRatingChange(rating.value)}
                />
                <span>{rating.label}</span>
              </label>
            ))}
          </section>

          <section className="hsb-filter-group">
            <h4>Top Locations</h4>
            {LOCATION_OPTIONS.map((loc) => (
              <label key={loc} className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedLocations.includes(loc)}
                  onChange={() => toggleArrayFilter(setSelectedLocations, loc)}
                />
                <span>{loc}</span>
              </label>
            ))}
          </section>

          <section className="hsb-filter-group">
            <h4>Room Views</h4>
            {VIEW_OPTIONS.map((view) => (
              <label key={view} className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedViews.includes(view)}
                  onChange={() => toggleArrayFilter(setSelectedViews, view)}
                />
                <span>{view}</span>
              </label>
            ))}
          </section>

          <section className="hsb-filter-group">
            <h4>Room Amenities</h4>
            {ROOM_AMENITY_OPTIONS.map((ram) => (
              <label key={ram} className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedRoomAmenities.includes(ram)}
                  onChange={() =>
                    toggleArrayFilter(setSelectedRoomAmenities, ram)
                  }
                />
                <span>{ram}</span>
              </label>
            ))}
          </section>

          <section className="hsb-filter-group">
            <h4>Top Hotels</h4>
            {CHAIN_OPTIONS.map((chain) => (
              <label key={chain} className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedChains.includes(chain)}
                  onChange={() => toggleArrayFilter(setSelectedChains, chain)}
                />
                <span>{chain}</span>
              </label>
            ))}
          </section>

          <section className="hsb-filter-group">
            <h4>Amenities</h4>
            {AMENITY_OPTIONS.map((amenity) => (
              <label key={amenity} className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedAmenities.includes(amenity)}
                  onChange={() =>
                    toggleArrayFilter(setSelectedAmenities, amenity)
                  }
                />
                <span>{amenity}</span>
              </label>
            ))}
          </section>

          <section className="hsb-filter-group">
            <h4>Deals & Offers</h4>
            {DEAL_OPTIONS.map((deal) => (
              <label key={deal} className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedDeals.includes(deal)}
                  onChange={() => toggleArrayFilter(setSelectedDeals, deal)}
                />
                <span>{deal}</span>
              </label>
            ))}
          </section>

          <section className="hsb-filter-group">
            <h4>Flexible Check-In/Out</h4>
            {FLEX_OPTIONS.map((flex) => (
              <label key={flex} className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedFlex.includes(flex)}
                  onChange={() => toggleArrayFilter(setSelectedFlex, flex)}
                />
                <span>{flex}</span>
              </label>
            ))}
          </section>

          <div className="hsb-filter-back-top-wrap hsb-filter-back-top-desktop">
            <button
              type="button"
              className="sb-btn-back-to-top"
              onClick={onScrollToTop}
            >
              <i className="bi bi-arrow-up-circle-fill" aria-hidden="true" />{" "}
              Back to Top
            </button>
          </div>
        </div>

        <div className="hsb-filters-footer">
          <button
            type="button"
            className="hsb-filters-apply-btn"
            onClick={handleClose}
          >
            Show Results
          </button>
        </div>
      </aside>
    </>
  );
}
