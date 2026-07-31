import { money } from "../../../shared/bookingData";

export default function RoomsSection({
  hotelRooms,
  selectedRoomIndex,
  setSelectedRoomIndex,
  nights,
  onBook,
}) {
  return (
    <section className="sb-hd-section" id="rooms">
      <div className="sb-hd-section-header">
        <h3 className="sb-hd-title">Available Room Options</h3>
        <p className="sb-hd-subtitle">
          Select your preferred room type to proceed with booking
        </p>
      </div>

      <div className="sb-hd-rooms">
        {hotelRooms.map((room, idx) => {
          const isSelected = selectedRoomIndex === idx;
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
                  src={
                    room.image ||
                    "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80"
                  }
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
                    <span>
                      <i className="bi bi-people" /> Max {room.maxGuests} Guests
                    </span>
                  </p>
                </div>
                <ul className="sb-hd-room-perks">
                  <li className="sb-hd-perk-highlight">
                    <i className="bi bi-egg-fried" /> {room.mealType}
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
                    setSelectedRoomIndex(idx);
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
    </section>
  );
}