import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import {
  money,
  dateLabel,
  defaultHotelSearch,
  getHotelByCode,
} from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import "./HotelDetail.css";

export default function HotelDetail({ hotelSearch, setHotelBooking }) {
  const { code } = useParams();
  const navigate = useNavigate();
  const search = hotelSearch || defaultHotelSearch;
  const hotel = getHotelByCode(code);
  const [activeImage, setActiveImage] = useState(0);

  if (!hotel) return <Navigate to="/hotel-search-results" replace />;

  const nights = Math.max(
    1,
    Math.ceil(
      (new Date(search.checkOut) - new Date(search.checkIn)) / 86400000,
    ),
  );

  const selectRoom = (room) => {
    setHotelBooking({
      hotel: { ...hotel, room: room.name, price: room.price },
      room,
      nights,
    });
    navigate("/hotel-guest-details");
  };

  return (
    <div className="sb-app-bg">
      <Header />
      <main className="sb-hd-wrap">
        <button className="sb-hd-back" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left" /> Back to results
        </button>
        <p className="sb-hd-stay-line">
          {dateLabel(search.checkIn)} - {dateLabel(search.checkOut)} - {nights}{" "}
          night{nights > 1 ? "s" : ""} - {search.rooms} room
          {search.rooms > 1 ? "s" : ""} - {search.adults + search.children}{" "}
          guest
          {search.adults + search.children > 1 ? "s" : ""}
        </p>

        <section className="sb-hd-gallery">
          <div
            className="sb-hd-gallery-main"
            style={{ backgroundImage: `url(${hotel.images[activeImage]})` }}
          />
          <div className="sb-hd-gallery-thumbs">
            {hotel.images.map((img, i) => (
              <button
                key={img}
                className={
                  i === activeImage
                    ? "sb-hd-thumb sb-hd-thumb-active"
                    : "sb-hd-thumb"
                }
                style={{ backgroundImage: `url(${img})` }}
                onClick={() => setActiveImage(i)}
                aria-label={`Show image ${i + 1}`}
              />
            ))}
          </div>
        </section>

        <div className="sb-hd-layout">
          <div className="sb-hd-main">
            <div className="sb-hd-info">
              <span className="sb-hd-eyebrow">{hotel.city}</span>
              <h1>{hotel.name}</h1>
              <p className="sb-hd-address">
                <i className="bi bi-geo-alt" /> {hotel.address}
              </p>
              <div className="sb-hd-rating">
                <span className="sb-hd-rating-badge">
                  <i className="bi bi-star-fill" /> {hotel.rating}
                </span>
                <span>{hotel.reviewCount} reviews</span>
                <span>{hotel.stars} star hotel</span>
              </div>
              <p className="sb-hd-desc">{hotel.description}</p>
            </div>

            <div className="sb-hd-block">
              <h3>Amenities</h3>
              <div className="sb-hotel-amenities">
                {hotel.amenities.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>

            <div className="sb-hd-block">
              <h3>Hotel policies</h3>
              <ul className="sb-hd-policy-list">
                {hotel.policies.map((p) => (
                  <li key={p}>
                    <i className="bi bi-check-circle" /> {p}
                  </li>
                ))}
              </ul>
            </div>

            <div className="sb-hd-block">
              <h3>Guest reviews</h3>
              {hotel.reviews.map((r) => (
                <div className="sb-hd-review" key={r.id}>
                  <div className="sb-hd-review-top">
                    <span>{r.author}</span>
                    <em>
                      <i className="bi bi-star-fill" /> {r.rating}
                    </em>
                  </div>
                  <p>{r.comment}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="sb-hd-side">
            <h3>Choose a room</h3>
            <div className="sb-hd-rooms">
              {hotel.rooms.map((room) => (
                <div className="sb-hd-room-card" key={room.id}>
                  <div>
                    <h4>{room.name}</h4>
                    <p className="sb-hd-room-meta">
                      {room.bedType} - Sleeps {room.capacity}
                    </p>
                    <ul className="sb-hd-room-perks">
                      <li>
                        {room.breakfastIncluded
                          ? "Breakfast included"
                          : "Room only"}
                      </li>
                      <li>
                        {room.refundable
                          ? "Free cancellation"
                          : "Non-refundable"}
                      </li>
                    </ul>
                  </div>
                  <div className="sb-hd-room-price">
                    <span>
                      {money(room.price)} <small>/ night</small>
                    </span>
                    <b>
                      {money(room.price * nights)} total for {nights} night
                      {nights > 1 ? "s" : ""}
                    </b>
                    <button
                      className="sb-primary"
                      onClick={() => selectRoom(room)}
                    >
                      Select room
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
