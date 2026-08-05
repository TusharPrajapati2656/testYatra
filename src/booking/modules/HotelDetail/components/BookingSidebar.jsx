import Calendar from "../../../../components/SearchBar/common/SearchFields/Calendar";
import { money } from "../../../shared/bookingData";
import { GUEST_OPTIONS, TAX_RATE } from "../constants";
import { formatDateLabel } from "../helpers";
import CustomDropdown from "./CustomDropdown";

export default function BookingSidebar({
  hotelRooms,
  selectedRoomIndex,
  setSelectedRoomIndex,
  selectedRoom,
  nights,
  currentSearch,
  activeCalendar,
  setActiveCalendar,
  calendarRef,
  handleDateSelect,
  handleGuestChange,
  onBook,
}) {
  const totalBase = (selectedRoom.price || 0) * nights;
  const tax = Math.round(totalBase * TAX_RATE);
  const grand = totalBase + tax;

  const roomOptions = hotelRooms.map((r, idx) => ({
    value: idx,
    label: r.name,
    sublabel: `${money(r.price)} / night`,
  }));

  return (
    <aside className="sb-hd-sidebar">
      <header className="sb-hd-card-top">
        <div className="sb-hd-badge-row">
          <span className="sb-hd-card-tag">
            <i className="bi bi-patch-check-fill" /> Best Value Guaranteed
          </span>
          {selectedRoom.refundable && (
            <span className="sb-hd-tag-flex">Free Cancellation</span>
          )}
        </div>
        <div className="sb-hd-price-heading">
          <div className="sb-hd-price-wrapper">
            <span className="sb-hd-currency-symbol">
              {money(selectedRoom.price || 0).slice(0, 1)}
            </span>
            <span className="sb-hd-amount">
              {money(selectedRoom.price || 0).slice(1)}
            </span>
          </div>
          <span className="sb-hd-per-night">/ night</span>
        </div>
        <span className="sb-hd-tax-note">
          <i className="bi bi-info-circle" /> Excludes estimated 12% GST &amp;
          fees
        </span>
      </header>

      <div className="sb-hd-card-form">
        <div className="sb-hd-input-group">
          <label>
            <i className="bi bi-door-open-fill" />
            <span>Select Room Category</span>
          </label>
          <CustomDropdown
            value={selectedRoomIndex}
            options={roomOptions}
            onChange={(val) => setSelectedRoomIndex(Number(val))}
          />
        </div>

        <div className="sb-hd-dates-row" ref={calendarRef}>
          {["checkIn", "checkOut"].map((field) => (
            <div
              key={field}
              className="sb-hd-input-group"
              style={{ position: "relative" }}
            >
              <label>
                <i
                  className={`bi bi-calendar-${field === "checkIn" ? "check" : "x"}-fill`}
                />
                <span>{field === "checkIn" ? "Check-In" : "Check-Out"}</span>
              </label>
              <button
                type="button"
                className={`sb-hd-date-trigger ${activeCalendar === field ? "is-active" : ""}`}
                onClick={() =>
                  setActiveCalendar((p) => (p === field ? null : field))
                }
              >
                <i className="bi bi-calendar3" />
                <span>{formatDateLabel(currentSearch[field])}</span>
              </button>

              {activeCalendar === field && (
                <div className="sb-hd-calendar-popover">
                  <Calendar
                    selectedDate={currentSearch[activeCalendar]}
                    startDate={currentSearch.checkIn}
                    endDate={currentSearch.checkOut}
                    singleMonth={true}
                    minDate={
                      activeCalendar === "checkOut"
                        ? (() => {
                            const today = new Date()
                              .toISOString()
                              .split("T")[0];
                            const baseIn =
                              currentSearch.checkIn >= today
                                ? currentSearch.checkIn
                                : today;
                            const d = new Date(`${baseIn}T00:00:00`);
                            d.setDate(d.getDate() + 1);
                            return d.toISOString().split("T")[0];
                          })()
                        : new Date().toISOString().split("T")[0]
                    }
                    onDateSelect={(d) => handleDateSelect(activeCalendar, d)}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="sb-hd-input-group">
          <label>
            <i className="bi bi-people-fill" />
            <span>Guests & Occupancy</span>
          </label>
          <CustomDropdown
            value={currentSearch.adults}
            options={GUEST_OPTIONS}
            onChange={handleGuestChange}
            dropUp={true}
          />
        </div>

        <div className="sb-hd-price-breakdown">
          <div className="sb-hd-breakdown-row">
            <span>
              Room Rate ({nights} {nights > 1 ? "nights" : "night"})
            </span>
            <b>{money(totalBase)}</b>
          </div>
          <div className="sb-hd-breakdown-row">
            <span>Taxes & Service Fees (12%)</span>
            <b>{money(tax)}</b>
          </div>
          <div className="sb-hd-divider" />
          <div className="sb-hd-breakdown-row sb-hd-total-row">
            <div className="sb-hd-total-label-wrap">
              <span className="sb-hd-total-title">Total Price</span>
              <small className="sb-hd-total-sub">Includes all taxes</small>
            </div>
            <strong className="sb-hd-grand-total">{money(grand)}</strong>
          </div>
        </div>

        <button
          type="button"
          className="sb-hd-book-btn"
          onClick={() => onBook()}
        >
          <span>Proceed to Booking</span>
          <i className="bi bi-arrow-right-short" />
        </button>

        <ul className="sb-hd-guarantees">
          <li>
            <i className="bi bi-shield-lock-fill" />
            Instant Booking Confirmation
          </li>
          <li>
            <i className="bi bi-credit-card-2-front-fill" />
            Pay Online or at Property
          </li>
          <li>
            <i
              className={`bi ${
                selectedRoom.refundable
                  ? "bi-check-circle-fill sb-text-success"
                  : "bi-info-circle-fill sb-text-muted"
              }`}
            />
            {selectedRoom.refundable
              ? "Free Cancellation Available"
              : "Non-refundable Rate"}
          </li>
        </ul>
      </div>
    </aside>
  );
}
