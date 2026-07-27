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

// Helper function to dynamically detect text before ':' and convert it to a Heading
const renderDescriptionWithHeadings = (descText) => {
  if (!descText) return null;

  // Clean HTML tags if any
  const cleanText = descText.replace(/<[^>]*>?/gm, "");
  
  // Split into individual non-empty lines/paragraphs
  const lines = cleanText
    .split(/\r?\n|\r/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return null;

  return lines.map((line, index) => {
    // Check if line contains a colon ':'
    if (line.includes(":")) {
      const parts = line.split(":");
      const headingPart = parts[0].trim();
      const contentPart = parts.slice(1).join(":").trim();

      // If text before ':' exists, render it as heading
      return (
        <div key={index} className="sb-hd-desc-group" style={{ marginBottom: "12px" }}>
          <h4
            className="sb-hd-sub-heading"
            style={{
              fontWeight: "700",
              fontSize: "1.8rem",
              color: "#1f2937",
              marginBottom: contentPart ? "4px" : "0",
            }}
          >
            {headingPart}
          </h4>
          {contentPart && (
            <p className="sb-hd-desc-p" style={{ margin: 0, color: "#4b5563" }}>
              {contentPart}
            </p>
          )}
        </div>
      );
    }

    // Normal paragraph if no colon is present
    return (
      <p key={index} className="sb-hd-desc-p" style={{ marginBottom: "8px", color: "#4b5563" }}>
        {line}
      </p>
    );
  });
};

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
        description: data.description || searchHotel.description || "",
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
            {/* Main Hotel Overview Section */}
            <div className="sb-hd-info sb-hd-block">
              <span className="sb-hd-eyebrow">{hotel.city || search.city}</span>
              <h1>{hotel.name}</h1>
              <p className="sb-hd-address">
                <i className="bi bi-geo-alt-fill" /> {hotel.address}
              </p>
              <div className="sb-hd-rating">
                <span className="sb-hd-rating-badge">
                  <i className="bi bi-star-fill" /> {hotel.rating || "N/A"}
                </span>
                <span>{hotel.reviewCount || 0} reviews</span>
                <span className="sb-hd-stat-sep">&middot;</span>
                <span>{hotel.stars} Star Hotel</span>
              </div>

              {/* Description Section with colon-based auto heading generation */}
              <div className="sb-hd-desc-section" style={{ marginTop: "16px" }}>
                <h3 className="sb-hd-desc-title" style={{ fontWeight: "700", fontSize: "2 rem", marginBottom: "10px" }}>
                  Description
                </h3>
                <div className="sb-hd-desc-container">
                  {renderDescriptionWithHeadings(hotel.description)}
                </div>
              </div>
            </div>

            {/* Amenities Section */}
            {(hotel.amenities || []).length > 0 && (
              <div className="sb-hd-block">
                <div className="sb-hd-block-header">
                  <i className="bi bi-grid-fill" />
                  <h3>Amenities</h3>
                </div>
                <div className="sb-hotel-amenities">
                  {hotel.amenities.map((item) => (
                    <span key={item} className="sb-hd-amenity-chip">
                      <i className="bi bi-check2-circle" /> {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Hotel Policies Section */}
            {(hotel.policies || []).length > 0 && (
              <div className="sb-hd-block">
                <div className="sb-hd-block-header">
                  <i className="bi bi-file-text-fill" />
                  <h3>Hotel policies</h3>
                </div>
                <ul className="sb-hd-policy-list">
                  {hotel.policies.map((p) => (
                    <li key={p}>
                      <i className="bi bi-clock-history" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Guest Reviews Section */}
            <div className="sb-hd-block">
              <div className="sb-hd-block-header">
                <i className="bi bi-chat-square-quote-fill" />
                <h3>Guest reviews</h3>
              </div>
              {hotel.reviews && hotel.reviews.length > 0 ? (
                <div className="sb-hd-reviews-grid">
                  {hotel.reviews.map((r) => (
                    <div className="sb-hd-review" key={r.id}>
                      <div className="sb-hd-review-top">
                        <span className="sb-hd-review-author">{r.author}</span>
                        <span className="sb-hd-review-badge">
                          <i className="bi bi-star-fill" /> {r.rating}
                        </span>
                      </div>
                      <p>{r.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="sb-hd-no-reviews">No customer reviews available yet.</p>
              )}
            </div>
          </div>

          {/* Right Sidebar: Room Selector */}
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
                        <i className={`bi ${/breakfast/i.test(room.mealType || "") || room.breakfastIncluded ? "bi-check-circle-fill text-success" : "bi-dash-circle"}`} />
                        {/breakfast/i.test(room.mealType || "") || room.breakfastIncluded
                          ? "Breakfast included"
                          : "Room only"}
                      </li>
                      <li>
                        <i className={`bi ${(room.isRefundable ?? room.refundable) ? "bi-check-circle-fill text-success" : "bi-x-circle"}`} />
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