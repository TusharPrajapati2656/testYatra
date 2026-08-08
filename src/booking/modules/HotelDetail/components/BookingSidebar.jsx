import { money } from "../../../shared/bookingData";
import { TAX_RATE } from "../constants";

export default function BookingSidebar({
  selectedRoom,
  nights,
  onBook,
  onNavigateToRooms,
}) {
  const totalBase = (selectedRoom.price || 0) * nights;
  const tax = Math.round(totalBase * TAX_RATE);
  const grand = totalBase + tax;

  return (
    <aside className="sb-hd-sidebar">
      <div className="sb-hd-header-div">
        <header className="sb-hd-card-top">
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
          <div className="sb-hd-badge-row">
            <span className="sb-hd-card-tag">
              <i className="bi bi-patch-check-fill" /> Best Value Guaranteed
            </span>
            {selectedRoom?.refundable !== false && (
              <span className="sb-hd-tag-flex">Free Cancellation</span>
            )}
          </div>
          <span className="sb-hd-tax-note">
            <i className="bi bi-info-circle" /> Excludes estimated 12% GST &amp;
            fees
          </span>
        </header>
        <div className="sb-hd-card-form">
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
        </div>
        {/* Room Category Navigation Card */}
        <div className="sb-hd-room-options-card" onClick={onNavigateToRooms}>
          <div className="sb-hd-room-card-content">
            <div className="sb-hd-room-card-info">
              <h4>Select Room Category</h4>
              <p>View available rooms &amp; upgrade options</p>
            </div>
          </div>
          <div className="sb-hd-room-card-action">
            <span>Choose Room</span>
            <i className="bi bi-chevron-right" />
          </div>
        </div>
      </div>
    </aside>
  );
}
