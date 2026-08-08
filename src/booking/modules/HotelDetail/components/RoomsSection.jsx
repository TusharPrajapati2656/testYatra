import { useState, useMemo, useRef, useEffect } from "react";
import { money } from "../../../shared/bookingData";

const ROOM_FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80",
];

export default function RoomsSection({
  hotelRooms = [],
  selectedRoomIndex,
  setSelectedRoomIndex,
  nights,
  onBook,
}) {
  const [selectedRoomNameFilter, setSelectedRoomNameFilter] = useState("all");
  const [mealFilter, setMealFilter] = useState("all"); // "all" | "included" | "not_included"
  const [freeCancellationOnly, setFreeCancellationOnly] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeSelectedRoom = useMemo(() => {
    if (selectedRoomNameFilter === "all") return null;
    return hotelRooms.find(
      (r) =>
        String(r.id) === String(selectedRoomNameFilter) ||
        r.name === selectedRoomNameFilter,
    );
  }, [hotelRooms, selectedRoomNameFilter]);

  const filteredRooms = useMemo(() => {
    return hotelRooms.filter((room) => {
      // 0. Room Name & Price filter check
      if (selectedRoomNameFilter !== "all") {
        const matchId = String(room.id || "") === String(selectedRoomNameFilter);
        const matchName = room.name === selectedRoomNameFilter;
        if (!matchId && !matchName) return false;
      }

      // 1. Breakfast filter check
      const hasBreakfast = Boolean(
        room.breakfastIncluded ||
          (room.mealType && room.mealType.toLowerCase().includes("breakfast")) ||
          (room.perks &&
            room.perks.some((p) => p.toLowerCase().includes("breakfast"))),
      );

      if (mealFilter === "included" && !hasBreakfast) {
        return false;
      }
      if (mealFilter === "not_included" && hasBreakfast) {
        return false;
      }

      // 2. Free Cancellation filter check
      if (freeCancellationOnly && !room.refundable) {
        return false;
      }

      return true;
    });
  }, [hotelRooms, selectedRoomNameFilter, mealFilter, freeCancellationOnly]);

  const hasActiveFilters =
    mealFilter !== "all" ||
    freeCancellationOnly ||
    selectedRoomNameFilter !== "all";

  return (
    <section className="sb-hd-section" id="rooms">
      <div className="sb-hd-section-header sb-hd-title-with-dropdown">
        <div className="sb-hd-title-row">
          <h3 className="sb-hd-title">Available Room Options</h3>

          {hotelRooms.length > 0 && (
            <div className="sb-custom-dropdown" ref={dropdownRef}>
              <button
                type="button"
                className={`sb-custom-dropdown-btn ${isDropdownOpen ? "open" : ""}`}
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                aria-expanded={isDropdownOpen}
                aria-label="Filter available rooms by name and amount"
              >
                <i className="bi bi-door-open-fill sb-custom-dropdown-icon" />
                <span className="sb-custom-dropdown-label">
                  {activeSelectedRoom ? (
                    <>
                      <strong>{activeSelectedRoom.name}</strong>
                      <span className="sb-custom-dropdown-price">
                        {money(activeSelectedRoom.price || 0)}/night
                      </span>
                    </>
                  ) : (
                    <span>
                      All Room Types ({hotelRooms.length} Available)
                    </span>
                  )}
                </span>
                <i
                  className={`bi bi-chevron-down sb-custom-dropdown-arrow ${
                    isDropdownOpen ? "rotated" : ""
                  }`}
                />
              </button>

              {isDropdownOpen && (
                <div className="sb-custom-dropdown-menu">
                  <div
                    className={`sb-custom-dropdown-item ${
                      selectedRoomNameFilter === "all" ? "selected" : ""
                    }`}
                    onClick={() => {
                      setSelectedRoomNameFilter("all");
                      setIsDropdownOpen(false);
                    }}
                  >
                    <div className="sb-custom-item-text">
                      <strong>All Room Types</strong>
                      <small>{hotelRooms.length} options available</small>
                    </div>
                    {selectedRoomNameFilter === "all" && (
                      <i className="bi bi-check-circle-fill sb-custom-check" />
                    )}
                  </div>

                  <div className="sb-custom-dropdown-divider" />

                  {hotelRooms.map((room, idx) => {
                    const roomVal = room.id || room.name;
                    const isSelected =
                      String(selectedRoomNameFilter) === String(roomVal) ||
                      selectedRoomNameFilter === room.name;

                    return (
                      <div
                        key={room.id || idx}
                        className={`sb-custom-dropdown-item ${
                          isSelected ? "selected" : ""
                        }`}
                        onClick={() => {
                          setSelectedRoomNameFilter(roomVal);
                          setIsDropdownOpen(false);
                        }}
                      >
                        <div className="sb-custom-item-text">
                          <strong>{room.name}</strong>
                          <small>
                            {room.bedType || "Standard Bed"}
                            {room.size ? ` · ${room.size}` : ""}
                          </small>
                        </div>
                        <div className="sb-custom-item-right">
                          <span className="sb-custom-price-badge">
                            {money(room.price || 0)}/night
                          </span>
                          {isSelected && (
                            <i className="bi bi-check-circle-fill sb-custom-check" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
        <p className="sb-hd-subtitle">
          Select your preferred room type to proceed with booking
        </p>
      </div>

      {/* Available Rooms Filters Bar */}
      <div className="sb-hd-room-filters-wrap">
        {/* Left Side: Filter Options */}
        <div className="sb-hd-filter-left-group">
          {/* Meal Plan Filter Group */}
          <div className="sb-hd-filter-group">
            <span className="sb-hd-filter-label">
              <i className="bi bi-cup-hot" /> Meal Plan:
            </span>
            <button
              type="button"
              className={`sb-hd-filter-chip ${mealFilter === "all" ? "active" : ""}`}
              onClick={() => setMealFilter("all")}
            >
              All
            </button>
            <button
              type="button"
              className={`sb-hd-filter-chip ${mealFilter === "included" ? "active" : ""}`}
              onClick={() => setMealFilter("included")}
            >
              <i className="bi bi-check-circle-fill" /> Breakfast Included
            </button>
            <button
              type="button"
              className={`sb-hd-filter-chip ${mealFilter === "not_included" ? "active" : ""}`}
              onClick={() => setMealFilter("not_included")}
            >
              Breakfast Not Included
            </button>
          </div>

          {/* Free Cancellation Policy Filter Group */}
          <div className="sb-hd-filter-group">
            <span className="sb-hd-filter-label">
              <i className="bi bi-shield-check" /> Policy:
            </span>
            <button
              type="button"
              className={`sb-hd-filter-chip ${freeCancellationOnly ? "active" : ""}`}
              onClick={() => setFreeCancellationOnly((prev) => !prev)}
            >
              Free Cancellation
              {freeCancellationOnly && <i className="bi bi-check-lg" />}
            </button>
          </div>
        </div>

        {/* Right Side: Reset Filters Button */}
        <div className="sb-hd-filter-right-group">
          {hasActiveFilters && (
            <button
              type="button"
              className="sb-hd-filter-clear-btn"
              onClick={() => {
                setMealFilter("all");
                setFreeCancellationOnly(false);
                setSelectedRoomNameFilter("all");
              }}
            >
              <i className="bi bi-x-circle" /> Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Rooms List / Empty State */}
      {filteredRooms.length > 0 ? (
        <div className="sb-hd-rooms">
          {filteredRooms.map((room, idx) => {
            const originalIdx = hotelRooms.findIndex(
              (r) => (r.id && r.id === room.id) || r.name === room.name,
            );
            const targetIdx = originalIdx >= 0 ? originalIdx : idx;
            const isSelected = selectedRoomIndex === targetIdx;
            const roomImg =
              room.image ||
              ROOM_FALLBACK_IMAGES[idx % ROOM_FALLBACK_IMAGES.length];
            const hasBreakfast = Boolean(
              room.breakfastIncluded ||
              (room.mealType &&
                room.mealType.toLowerCase().includes("breakfast")) ||
              (room.perks &&
                room.perks.some((p) => p.toLowerCase().includes("breakfast"))),
            );

            return (
              <article
                key={room.id || idx}
                className={`sb-hd-room-card ${isSelected ? "sb-hd-room-selected" : ""}`}
              >
                {isSelected && (
                  <div className="sb-hd-selected-badge">
                    <i className="bi bi-check-circle-fill" /> Selected
                  </div>
                )}
                <div className="sb-hd-room-media">
                  <img
                    src={roomImg}
                    alt={room.name}
                    className="sb-hd-room-img"
                    loading="lazy"
                  />
                  <span className="sb-hd-room-size-badge">
                    <i className="bi bi-aspect-ratio" /> {room.size}
                  </span>
                </div>
                <div className="sb-hd-room-info">
                  <div className="sb-hd-room-head">
                    <h4 className="sb-hd-room-title">{room.name}</h4>
                    <p className="sb-hd-room-meta">
                      <span>
                        <i className="bi bi-journals" /> {room.bedType}
                      </span>
                      <span className="sb-hd-dot">•</span>
                    </p>
                  </div>
                  <ul className="sb-hd-room-perks">
                    <li
                      className={
                        hasBreakfast
                          ? "sb-hd-perk-highlight sb-text-success"
                          : "sb-hd-perk-highlight"
                      }
                    >
                      <i
                        className={
                          hasBreakfast
                            ? "bi bi-cup-hot-fill"
                            : "bi bi-egg-fried"
                        }
                      />{" "}
                      {hasBreakfast
                        ? "Breakfast Included"
                        : "Breakfast Not Included"}
                    </li>
                    <li
                      className={
                        room.refundable ? "sb-text-success" : "sb-text-muted"
                      }
                    >
                      <i
                        className={
                          room.refundable
                            ? "bi bi-shield-check"
                            : "bi bi-info-circle"
                        }
                      />
                      {room.refundable
                        ? "Free Cancellation until 24 hrs prior"
                        : "Non-refundable Rate"}
                    </li>
                    {room.perks?.map((p, i) => (
                      <li key={i}>
                        <i className="bi bi-check2" /> {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="sb-hd-room-price">
                  <div className="sb-hd-price-box">
                    <div className="sb-hd-price-per-night">
                      <span className="sb-hd-price-amount">
                        {money(room.price || 0)}
                      </span>
                      <small className="sb-hd-price-unit">/ night</small>
                    </div>
                    <span className="sb-hd-total-price">
                      {money((room.price || 0) * nights)} total for {nights}{" "}
                      {nights > 1 ? "nights" : "night"}
                    </span>
                    <span className="sb-hd-tax-inclusive">
                      + Taxes &amp; fees extra
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`sb-hd-reserve-btn ${isSelected ? "sb-btn-active" : ""}`}
                    onClick={() => {
                      setSelectedRoomIndex(targetIdx);
                      onBook(room);
                    }}
                  >
                    {isSelected ? "Selected" : "Select Room"}
                    <i className="bi bi-arrow-right-short" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="sb-hd-no-rooms">
          <i className="bi bi-funnel-fill" />
          <h4>No rooms match your active filters</h4>
          <p>
            Try turning off the Free Cancellation or Meal Plan filter to view
            all available options.
          </p>
          <button
            type="button"
            className="sb-hd-reset-btn"
            onClick={() => {
              setMealFilter("all");
              setFreeCancellationOnly(false);
            }}
          >
            Reset All Filters
          </button>
        </div>
      )}
    </section>
  );
}
