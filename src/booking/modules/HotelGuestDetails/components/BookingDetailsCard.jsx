import { formatDate, amenityIcon, hotelImageSrc } from "../helpers";
import "../styles/booking-overview.css"
import { DEFAULT_HOTEL_IMAGE } from "../constants";

export default function BookingDetailsCard({
  hotel,
  room,
  nights,
  roomsCount,
  adults,
  children,
  checkIn,
  checkOut,
}) {
  const checkInLabel = formatDate(checkIn);
  const checkOutLabel = formatDate(checkOut);
  const displayedAmenities = (hotel.amenities || []).slice(0, 6);
  const imgSrc = hotelImageSrc(hotel, DEFAULT_HOTEL_IMAGE);

  return (
    <section className="hgd-card hgd-booking-detail">
      <div className="hgd-card-head">
        <div className="hgd-card-head-icon">
          <i className="bi bi-building-fill-check" />
        </div>
        <div>
          <h2>Booking Details</h2>
          <p>Review your stay before confirming guest information</p>
        </div>
      </div>

      <div className="hgd-hotel-overfiew--section">
        <div className="hgd-hotel-block">
          <div className="hgd-hotel-img-wrap">
            <img src={imgSrc} alt={hotel.name} className="hgd-hotel-img" />
            {hotel.stars > 0 && (
              <span className="hgd-star-badge">
                {Array.from({ length: Math.min(hotel.stars, 5) }).map((_, i) => (
                  <i key={i} className="bi bi-star-fill" />
                ))}
              </span>
            )}
          </div>

          <div className="hgd-hotel-meta">
            <h3 className="hgd-hotel-name">{hotel.name}</h3>
            <p className="hgd-hotel-address">
              <i className="bi bi-geo-alt-fill" />
              {hotel.address || `${hotel.area || ""}, ${hotel.city || ""}`}
            </p>
            <div className="hgd-rating-row">
              <span className="hgd-rating-pill">
                <i className="bi bi-star-fill" /> {hotel.rating || "4.5"}
              </span>
              <span className="hgd-review-count">
                {hotel.reviewCount || 0} reviews
              </span>
            </div>
          </div>
        </div>

        <div className="hgd-stay-grid">
          <div className="hgd-stay-item">
            <span className="hgd-stay-label">
              <i className="bi bi-calendar-check" /> Check-in
            </span>
            <strong>{checkInLabel}</strong>
            <small>From 2:00 PM</small>
          </div>
          <div className="hgd-stay-divider" />
          <div className="hgd-stay-item">
            <span className="hgd-stay-label">
              <i className="bi bi-calendar-x" /> Check-out
            </span>
            <strong>{checkOutLabel}</strong>
            <small>Until 11:00 AM</small>
          </div>
          <div className="hgd-stay-divider" />
          <div className="hgd-stay-item">
            <span className="hgd-stay-label">
              <i className="bi bi-moon-stars" /> Duration
            </span>
            <strong>
              {nights} night{nights > 1 ? "s" : ""}
            </strong>
            <small>
              {roomsCount} room{roomsCount > 1 ? "s" : ""}
            </small>
          </div>
        </div>
      </div>

      <div className="hgd-room-row">
        <div className="hgd-room-info">
          <span className="hgd-room-tag">Selected Room</span>
          <h4>{room.name || hotel.room || "Standard Room"}</h4>
          <p>
            {room.bedType && <span>{room.bedType}</span>}
            {room.mealType && (
              <>
                <span className="hgd-dot">·</span>
                <span>{room.mealType}</span>
              </>
            )}
            {room.size && (
              <>
                <span className="hgd-dot">·</span>
                <span>{room.size}</span>
              </>
            )}
          </p>
        </div>
        <div className="hgd-occupancy">
          <i className="bi bi-people-fill" />
          <span>
            {adults} Adult{adults > 1 ? "s" : ""}
            {children > 0 ? `, ${children} Child` : ""}
          </span>
        </div>
      </div>

      {displayedAmenities.length > 0 && (
        <div className="hgd-services">
          <h5>Services & Amenities</h5>
          <div className="hgd-amenity-chips">
            {displayedAmenities.map((item) => (
              <span key={item} className="hgd-amenity-chip">
                <i className={`bi ${amenityIcon(item)}`} />
                {item}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}