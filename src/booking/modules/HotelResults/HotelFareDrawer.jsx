import { money } from "../../shared/bookingData";
import "./HotelFareDrawer.css";

// Quick "which room can I get and for how much" popup — opened from the
// results list's "View Fare" button. Unlike flights' FareDrawer, room/rate
// data is already sitting on the Hotel object from /hotels/search, so this
// never needs its own network call; picking a room goes straight into the
// same PreBook flow HotelDetail's Rooms & Rates tab uses.
export default function HotelFareDrawer({
  hotel,
  nights,
  onClose,
  onSelectRoom,
  selectingRoomCode,
  selectError,
  onViewFullDetails,
}) {
  if (!hotel) return null;

  const rooms = hotel.rooms || [];

  return (
    <div className="sb-modal-backdrop" onMouseDown={onClose}>
      <div className="sb-fare-modal sb-hotel-fare-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="sb-modal-head">
          <div>
            <span>Available Room Options</span>
            <h2>{hotel.name}</h2>
          </div>
          <button onClick={onClose} aria-label="Close">
            <i className="bi bi-x-lg" />
          </button>
        </div>

        {selectError && (
          <div className="sb-search-notice sb-search-notice--error sb-hfd-error">
            <i className="bi bi-info-circle" />
            <span>{selectError}</span>
          </div>
        )}

        <div className="sb-hfd-body">
          {rooms.length === 0 ? (
            <div className="sb-empty sb-fare-status">
              <i className="bi bi-door-closed" />
              <h3>No room rates available</h3>
              <p>This hotel has no bookable rooms for the selected dates right now.</p>
            </div>
          ) : (
            <div className="sb-hfd-room-list">
              {rooms.map((room) => (
                <div className="sb-hfd-room-card" key={room.bookingCode}>
                  <div className="sb-hfd-room-info">
                    <h4>{room.name}</h4>
                    <ul className="sb-hfd-room-perks">
                      <li>
                        <i className="bi bi-egg-fried" /> {room.mealType || "Room only"}
                      </li>
                      <li className={room.isRefundable ? "sb-text-success" : "sb-text-muted"}>
                        <i className={room.isRefundable ? "bi bi-shield-check" : "bi bi-info-circle"} />
                        {room.isRefundable ? "Free cancellation" : "Non-refundable"}
                      </li>
                      {room.inclusion && (
                        <li>
                          <i className="bi bi-check2" /> {room.inclusion}
                        </li>
                      )}
                    </ul>
                  </div>
                  <div className="sb-hfd-room-price">
                    <span className="sb-hfd-price-amount">{money(room.price)}</span>
                    <small>/ night</small>
                    <b>
                      {money(room.price * nights)} total for {nights} night
                      {nights > 1 ? "s" : ""}
                    </b>
                    <button
                      type="button"
                      className="sb-primary"
                      onClick={() => onSelectRoom(room)}
                      disabled={selectingRoomCode === room.bookingCode}
                    >
                      {selectingRoomCode === room.bookingCode ? "Checking availability…" : "Select room"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="sb-modal-foot sb-hfd-foot">
          <button type="button" className="sb-hfd-full-details" onClick={onViewFullDetails}>
            View full hotel details <i className="bi bi-arrow-right" />
          </button>
        </div>
      </div>
    </div>
  );
}
