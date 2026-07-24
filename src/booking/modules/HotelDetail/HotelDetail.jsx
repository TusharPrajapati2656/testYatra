import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import {
  money,
  dateLabel,
  defaultHotelSearch,
} from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import api from "../../../services/api";
import "./HotelDetail.css";

export default function HotelDetail({ hotelSearch, setHotelBooking }) {
  const { code } = useParams();
  const navigate = useNavigate();
  const search = hotelSearch || defaultHotelSearch;
  const [hotel, setHotel] = useState(() => {
    const cached = sessionStorage.getItem(`hotel-result:${code}`);
    return cached ? JSON.parse(cached) : null;
  });
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const cached = sessionStorage.getItem(`hotel-result:${code}`);
    if (!cached) return;
    const searchHotel = JSON.parse(cached);
    api.get("/api/hotels/details", { params: { hotelCode: code } })
      .then(({ data }) => setHotel({
        ...searchHotel,
        name: data.name || searchHotel.name,
        city: data.cityName || search.city,
        address: data.address || searchHotel.location,
        stars: Number.parseInt(data.starRating, 10) || Math.round(searchHotel.rating) || 0,
        images: data.images?.length ? data.images : (searchHotel.imageUrl ? [searchHotel.imageUrl] : []),
        description: data.description || "",
        amenities: data.facilities ? data.facilities.split(",").map((item) => item.trim()).filter(Boolean) : searchHotel.amenities || [],
        policies: [data.checkInTime && `Check-in from ${data.checkInTime}`, data.checkOutTime && `Check-out until ${data.checkOutTime}`].filter(Boolean),
        reviews: [],
      }))
      .catch(() => setHotel({
        ...searchHotel,
        city: search.city,
        address: searchHotel.location,
        stars: Math.round(searchHotel.rating) || 0,
        images: searchHotel.imageUrl ? [searchHotel.imageUrl] : [],
        description: searchHotel.description || "",
        policies: [],
        reviews: [],
      }));
  }, [code, search.city]);

  if (!hotel) return <Navigate to="/hotel-search-results" replace />;

  const nights = Math.max(
    1,
    Math.ceil(
      (new Date(search.checkOut) - new Date(search.checkIn)) / 86400000,
    ),
  );

  const selectRoom = (room) => {
    const bookingCode = room.bookingCode || hotel.bookingCode;
    setHotelBooking({
      hotel: { ...hotel, bookingCode, room: room.name, price: room.price, isTotalPrice: true, images: hotel.images || [hotel.imageUrl].filter(Boolean) },
      room: { ...room, bookingCode },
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
            style={{ backgroundImage: `url(${hotel.images?.[activeImage] || hotel.imageUrl})` }}
          />
          <div className="sb-hd-gallery-thumbs">
            {(hotel.images?.length ? hotel.images : [hotel.imageUrl]).filter(Boolean).map((img, i) => (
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
              <span className="sb-hd-eyebrow">{hotel.city || search.city}</span>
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
                {(hotel.amenities || []).map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>

            <div className="sb-hd-block">
              <h3>Hotel policies</h3>
              <ul className="sb-hd-policy-list">
                {(hotel.policies || []).map((p) => (
                  <li key={p}>
                    <i className="bi bi-check-circle" /> {p}
                  </li>
                ))}
              </ul>
            </div>

            <div className="sb-hd-block">
              <h3>Guest reviews</h3>
                {(hotel.reviews || []).map((r) => (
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
              {(hotel.rooms || []).map((room) => (
                <div className="sb-hd-room-card" key={room.bookingCode || room.id}>
                  <div>
                    <h4>{room.name}</h4>
                    <p className="sb-hd-room-meta">
                      {room.mealType || room.bedType || "Room"}
                    </p>
                    <ul className="sb-hd-room-perks">
                      <li>
                        {/breakfast/i.test(room.mealType || "") || room.breakfastIncluded
                          ? "Breakfast included"
                          : "Room only"}
                      </li>
                      <li>
                        {room.isRefundable ?? room.refundable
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
                      {money(room.price)} total for {nights} night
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
