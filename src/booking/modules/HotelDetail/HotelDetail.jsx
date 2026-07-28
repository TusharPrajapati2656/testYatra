import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { money, dateLabel } from "../../shared/bookingData";
import api from "../../../services/api";
import Header from "../../../components/common/Header/Header";
import "./HotelDetail.css";

// Real per-room facts only — HotelRoom never carries bedType/maxGuests/size,
// so those aren't rendered anywhere below (the reference design fabricated
// them; the backend has no such fields).
function roomBadges(hotel, room) {
  const badges = [];
  if (hotel?.category) badges.push({ icon: "bi-award", label: "Category", value: hotel.category });
  if (room?.mealType) badges.push({ icon: "bi-egg-fried", label: "Meal plan", value: room.mealType });
  badges.push({
    icon: room?.isRefundable ? "bi-shield-check" : "bi-info-circle",
    label: "Cancellation",
    value: room?.isRefundable ? "Free cancellation" : "Non-refundable",
  });
  return badges;
}

// TBO's `Map` field is typically "lat|long" or "lat,long" — build a Maps
// link only when it actually parses as coordinates, never a fabricated pin.
function mapsLink(raw) {
  if (!raw) return null;
  const m = String(raw).match(/(-?\d{1,3}\.\d+)[|,\s]+(-?\d{1,3}\.\d+)/);
  if (!m) return null;
  return `https://www.google.com/maps?q=${m[1]},${m[2]}`;
}

export default function HotelDetail({ hotelSearch, setHotelBooking }) {
  const navigate = useNavigate();
  const location = useLocation();
  // The real Hotel object (incl. rooms[]/rates) only exists on the search
  // response that got us here — /hotels/details has no room/rate data, so
  // there's nothing to re-fetch it from on a direct link or refresh.
  const navHotel = location.state?.hotel;
  const search = location.state?.search || hotelSearch;

  const [activeTab, setActiveTab] = useState("overview");
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [detail, setDetail] = useState(null);
  const [detailStatus, setDetailStatus] = useState("loading"); // loading | ready | error
  const [selectedRoomIndex, setSelectedRoomIndex] = useState(0);
  const [selectingRoomCode, setSelectingRoomCode] = useState(null);
  const [selectError, setSelectError] = useState(null);
  const thumbsRef = useRef(null);

  // 3 thumbs visible at a time (vertical strip on desktop, horizontal on
  // mobile via the CSS media query) — these buttons page by one screenful.
  const scrollThumbs = (dir) => {
    const el = thumbsRef.current;
    if (!el) return;
    const vertical = el.clientHeight >= el.clientWidth;
    if (vertical) {
      el.scrollBy({ top: dir * (el.clientHeight / 3), behavior: "smooth" });
    } else {
      el.scrollBy({ left: dir * (el.clientWidth / 3), behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (!navHotel) return;
    let cancelled = false;
    setDetailStatus("loading");

    api
      .get("/hotels/details", { params: { hotelCode: navHotel.id } })
      .then(({ data }) => {
        if (cancelled) return;
        setDetail(data);
        setDetailStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setDetailStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [navHotel?.id]);

  if (!navHotel || !search) return <Navigate to="/hotel-search-results" replace />;

  const nights = Math.max(
    1,
    Math.ceil((new Date(search.checkOut) - new Date(search.checkIn)) / 86400000),
  );

  const images = detail?.images?.length
    ? detail.images
    : navHotel.imageUrl
      ? [navHotel.imageUrl]
      : [];

  const hotelRooms = navHotel.rooms || [];
  const selectedRoom = hotelRooms[selectedRoomIndex] || hotelRooms[0] || null;
  const selectedBase = (selectedRoom?.price || 0) * nights;
  const selectedTax = Math.round(selectedBase * 0.12);

  const selectRoom = async (room) => {
    setSelectingRoomCode(room.bookingCode);
    setSelectError(null);
    try {
      const { data: prebook } = await api.post("/hotels/prebook", {
        bookingCode: room.bookingCode,
      });
      setHotelBooking({ hotel: navHotel, room, prebook, nights });
      navigate("/hotel-guest-details");
    } catch (err) {
      setSelectError(
        err.response?.data?.error || "This room is no longer available. Please pick another.",
      );
    } finally {
      setSelectingRoomCode(null);
    }
  };

  const guestCount = (search.adults || 0) + (search.children || 0);
  const gmaps = mapsLink(detail?.map);
  const facilities = (detail?.facilities || "")
    .split(",")
    .map((f) => f.trim())
    .filter(Boolean);

  return (
    <div className="sb-app-bg">
      <Header />
      <main className="sb-hd-wrap">
        <button className="sb-hd-back" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left" /> Back to results
        </button>

        <header className="sb-hd-header-meta">
          <div>
            <h1>{navHotel.name}</h1>
            <p className="sb-hd-stay-line">
              {dateLabel(search.checkIn)} - {dateLabel(search.checkOut)} - {nights} night
              {nights > 1 ? "s" : ""} - {search.rooms} room{search.rooms > 1 ? "s" : ""} -{" "}
              {guestCount} guest{guestCount > 1 ? "s" : ""}
            </p>
          </div>
          <div className="sb-hd-rating-header">
            {navHotel.rating > 0 && (
              <span className="sb-hd-rating-badge">
                <i className="bi bi-star-fill" /> {navHotel.rating}
              </span>
            )}
            {navHotel.ratingLabel && <b>{navHotel.ratingLabel}</b>}
            {navHotel.category && <small>{navHotel.category}</small>}
          </div>
        </header>

        {images.length > 0 ? (
          <section className="sb-hd-gallery">
            <div
              className="sb-hd-gallery-main"
              style={{ backgroundImage: `url(${images[activeImage] || images[0]})` }}
            />
            {images.length > 1 && (
              <div className="sb-hd-gallery-thumbs-wrap">
                {images.length > 3 && (
                  <button
                    type="button"
                    className="sb-hd-thumb-nav sb-hd-thumb-nav-prev"
                    onClick={() => scrollThumbs(-1)}
                    aria-label="Previous photos"
                  >
                    <i className="bi bi-chevron-up" />
                  </button>
                )}
                <div className="sb-hd-gallery-thumbs" ref={thumbsRef}>
                  {images.map((img, i) =>
                    i === activeImage ? null : (
                      <button
                        key={img}
                        className="sb-hd-thumb"
                        style={{ backgroundImage: `url(${img})` }}
                        onClick={() => setActiveImage(i)}
                        aria-label={`Show image ${i + 1}`}
                      />
                    ),
                  )}
                </div>
                {images.length > 3 && (
                  <button
                    type="button"
                    className="sb-hd-thumb-nav sb-hd-thumb-nav-next"
                    onClick={() => scrollThumbs(1)}
                    aria-label="More photos"
                  >
                    <i className="bi bi-chevron-down" />
                  </button>
                )}
              </div>
            )}
          </section>
        ) : (
          <section className="sb-hd-gallery sb-hd-gallery-empty">
            <i className="bi bi-building" />
          </section>
        )}

        <nav className="sb-hd-nav-tabs">
          {[
            ["overview", "Overview"],
            ["rooms", "Rooms & Rates"],
            ["location", "Location & Policies"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={activeTab === key ? "active" : ""}
              onClick={() => setActiveTab(key)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="sb-hd-overview-container">
          <div className="sb-hd-overview-main">
            {activeTab === "overview" && (
              <>
                <article className="sb-hd-block sb-hd-hero-card">
                  <div className="sb-hd-block-header">
                    <span className="sb-hd-section-badge">Welcome</span>
                    <h3>Property Overview</h3>
                  </div>
                  {detailStatus === "loading" && <p className="sb-hd-desc">Loading hotel details…</p>}
                  {detailStatus === "error" && (
                    <p className="sb-hd-desc">Couldn't load the full description right now.</p>
                  )}
                  {detail?.description && (
                    <>
                      <p className={`sb-hd-desc ${isDescExpanded ? "sb-hd-desc-expanded" : ""}`}>
                        {detail.description}
                      </p>
                      <button
                        type="button"
                        className="sb-hd-readmore-btn"
                        onClick={() => setIsDescExpanded((v) => !v)}
                      >
                        {isDescExpanded ? "Show Less" : "Read Full Story"}{" "}
                        <i className={`bi bi-chevron-${isDescExpanded ? "up" : "down"}`} />
                      </button>
                    </>
                  )}
                </article>

                {selectedRoom && (
                  <div className="sb-hd-perks-banner">
                    {roomBadges(navHotel, selectedRoom).map((b) => (
                      <div className="sb-hd-perk-item" key={b.label}>
                        <i className={`bi ${b.icon}`} />
                        <div>
                          <strong>{b.value}</strong>
                          <small>{b.label}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {facilities.length > 0 && (
                  <article className="sb-hd-block">
                    <div className="sb-hd-block-header">
                      <span className="sb-hd-section-badge">Comforts</span>
                      <h3>Key Amenities</h3>
                    </div>
                    <div className="sb-hotel-amenities">
                      {facilities.map((item) => (
                        <span key={item} className="sb-amenity-chip">
                          <i className="bi bi-check-circle-fill" /> {item}
                        </span>
                      ))}
                    </div>
                  </article>
                )}
              </>
            )}

            {activeTab === "rooms" && (
              <article className="sb-hd-block">
                <div className="sb-hd-section-header">
                  <h3 className="sb-hd-title">Available Room Options</h3>
                  <p className="sb-hd-subtitle">
                    Select your preferred room type to proceed with booking
                  </p>
                </div>

                {selectError && (
                  <div className="sb-search-notice sb-search-notice--error">
                    <i className="bi bi-info-circle" />
                    <span>{selectError}</span>
                  </div>
                )}

                <div className="sb-hd-rooms">
                  {hotelRooms.length === 0 ? (
                    <p className="sb-hd-desc">No room rates available for this hotel right now.</p>
                  ) : (
                    hotelRooms.map((room, idx) => {
                      const isSelected = selectedRoomIndex === idx;
                      return (
                        <article
                          key={room.bookingCode}
                          className={`sb-hd-room-card ${isSelected ? "sb-hd-room-selected" : ""}`}
                        >
                          <div className="sb-hd-room-info">
                            <div className="sb-hd-room-head">
                              <h4 className="sb-hd-room-title">{room.name}</h4>
                            </div>
                            <ul className="sb-hd-room-perks">
                              <li className="sb-hd-perk-highlight">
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
                              {(room.promotions || []).map((p) => (
                                <li key={p}>
                                  <i className="bi bi-tag" /> {p}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="sb-hd-room-price">
                            <div className="sb-hd-price-box">
                              <div className="sb-hd-price-per-night">
                                <span className="sb-hd-price-amount">{money(room.price)}</span>
                                <small className="sb-hd-price-unit">/ night</small>
                              </div>
                              <span className="sb-hd-total-price">
                                {money(room.price * nights)} total for {nights} night
                                {nights > 1 ? "s" : ""}
                              </span>
                            </div>

                            <button
                              type="button"
                              className={`sb-hd-reserve-btn ${isSelected ? "sb-btn-active" : ""}`}
                              onClick={() => {
                                setSelectedRoomIndex(idx);
                                selectRoom(room);
                              }}
                              disabled={selectingRoomCode === room.bookingCode}
                            >
                              {selectingRoomCode === room.bookingCode
                                ? "Checking availability…"
                                : "Select room"}
                              <i className="bi bi-arrow-right-short" />
                            </button>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </article>
            )}

            {activeTab === "location" && (
              <article className="sb-hd-block">
                <h3>Location & Property Info</h3>
                <div className="sb-hd-location-layout">
                  <div className="sb-hd-location-left">
                    <h4>
                      <i className="bi bi-geo-alt-fill" /> Hotel Address
                    </h4>
                    <p>
                      {detail?.address ||
                        [navHotel.location, detail?.cityName, detail?.countryName]
                          .filter(Boolean)
                          .join(", ") ||
                        "Address not available"}
                    </p>
                    {gmaps && (
                      <a href={gmaps} target="_blank" rel="noreferrer" className="sb-hd-link">
                        Open in Google Maps <i className="bi bi-box-arrow-up-right" />
                      </a>
                    )}

                    {(detail?.checkInTime || detail?.checkOutTime) && (
                      <>
                        <hr />
                        <h4>Check-in / Check-out</h4>
                        <ul className="sb-hd-policy-list">
                          {detail?.checkInTime && (
                            <li>
                              <i className="bi bi-box-arrow-in-right" /> Check-in from{" "}
                              {detail.checkInTime}
                            </li>
                          )}
                          {detail?.checkOutTime && (
                            <li>
                              <i className="bi bi-box-arrow-right" /> Check-out until{" "}
                              {detail.checkOutTime}
                            </li>
                          )}
                        </ul>
                      </>
                    )}

                    {detail?.fees?.length > 0 && (
                      <>
                        <hr />
                        <h4>Additional Charges (payable at hotel)</h4>
                        <ul className="sb-hd-policy-list">
                          {detail.fees.map((f, i) => (
                            <li key={i}>
                              <i className="bi bi-cash-coin" /> {f.type}: {f.currency} {f.value}
                              {f.chargeType ? ` (${f.chargeType})` : ""}
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>

                  <div className="sb-hd-location-right">
                    {detail?.attractions ? (
                      <div className="sb-hd-attractions">
                        <h4>Nearby Attractions</h4>
                        <p>{detail.attractions}</p>
                      </div>
                    ) : (
                      <div className="sb-hd-map-placeholder">
                        <i className="bi bi-map-fill" />
                        <p>No nearby attraction details available</p>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            )}
          </div>

          {/* Sticky booking sidebar */}
          <aside className="sb-hd-sidebar">
            <div className="sb-hd-booking-card">
              <header className="sb-hd-card-top">
                <div className="sb-hd-badge-row">
                  {selectedRoom?.isRefundable && (
                    <span className="sb-hd-tag-flex">Free Cancellation</span>
                  )}
                </div>
                <div className="sb-hd-price-heading">
                  <div className="sb-hd-price-wrapper">
                    <span className="sb-hd-currency-symbol">
                      {money(selectedRoom?.price || 0).slice(0, 1)}
                    </span>
                    <span className="sb-hd-amount">
                      {money(selectedRoom?.price || 0).slice(1)}
                    </span>
                  </div>
                  <span className="sb-hd-per-night">/ night</span>
                </div>
                <span className="sb-hd-tax-note">
                  <i className="bi bi-info-circle" /> Excludes estimated 12% GST & fees
                </span>
              </header>

              <div className="sb-hd-card-form">
                {hotelRooms.length > 0 && (
                  <div className="sb-hd-input-group">
                    <label htmlFor="room-select">
                      <i className="bi bi-door-open-fill" />
                      <span>Select Room Category</span>
                    </label>
                    <div className="sb-hd-select-wrapper">
                      <select
                        id="room-select"
                        value={selectedRoomIndex}
                        onChange={(e) => setSelectedRoomIndex(Number(e.target.value))}
                        className="sb-hd-custom-select"
                      >
                        {hotelRooms.map((r, idx) => (
                          <option key={r.bookingCode} value={idx}>
                            {r.name} - {money(r.price)}/night
                          </option>
                        ))}
                      </select>
                      <i className="bi bi-chevron-down sb-hd-select-arrow" />
                    </div>
                  </div>
                )}

                <div className="sb-hd-price-breakdown">
                  <div className="sb-hd-breakdown-row">
                    <span>
                      Room rate ({nights} {nights > 1 ? "nights" : "night"})
                    </span>
                    <b>{money(selectedBase)}</b>
                  </div>
                  <div className="sb-hd-breakdown-row">
                    <span>Estimated taxes & fees (12%)</span>
                    <b>{money(selectedTax)}</b>
                  </div>
                  <div className="sb-hd-divider" />
                  <div className="sb-hd-breakdown-row sb-hd-total-row">
                    <div className="sb-hd-total-label-wrap">
                      <span className="sb-hd-total-title">Estimated total</span>
                      <small className="sb-hd-total-sub">Confirmed at payment</small>
                    </div>
                    <strong className="sb-hd-grand-total">{money(selectedBase + selectedTax)}</strong>
                  </div>
                </div>

                {selectError && (
                  <div className="sb-search-notice sb-search-notice--error">
                    <i className="bi bi-info-circle" />
                    <span>{selectError}</span>
                  </div>
                )}

                <button
                  type="button"
                  className="sb-hd-book-btn"
                  disabled={!selectedRoom || selectingRoomCode === selectedRoom?.bookingCode}
                  onClick={() => selectedRoom && selectRoom(selectedRoom)}
                >
                  <span>
                    {selectedRoom && selectingRoomCode === selectedRoom.bookingCode
                      ? "Checking availability…"
                      : "Proceed to Booking"}
                  </span>
                  <i className="bi bi-arrow-right-short" />
                </button>

                <ul className="sb-hd-guarantees">
                  <li>
                    <i className="bi bi-shield-lock-fill" />
                    <span>Instant booking confirmation</span>
                  </li>
                  <li>
                    <i className="bi bi-credit-card-2-front-fill" />
                    <span>Secure online payment</span>
                  </li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
