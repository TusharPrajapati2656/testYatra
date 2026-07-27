import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { dateLabel, HOTEL_STEPS } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";
import { useCountries } from "../../../hooks/useCountries";
import "./HotelGuestDetails.css";

// Maps a free-text amenity label to a Bootstrap icon so the pill list
// picks up an icon automatically without changing the underlying data.
const AMENITY_ICON_MAP = [
  [/breakfast/i, "bi-cup-hot-fill"],
  [/wi-?fi/i, "bi-wifi"],
  [/airport|transfer|shuttle/i, "bi-airplane-fill"],
  [/parking/i, "bi-p-circle-fill"],
  [/pool/i, "bi-water"],
  [/gym|fitness/i, "bi-heart-pulse-fill"],
  [/spa/i, "bi-flower1"],
];

const amenityIcon = (label) => {
  const match = AMENITY_ICON_MAP.find(([pattern]) => pattern.test(label));
  return match ? match[1] : "bi-check2-circle";
};

const TRUST_ITEMS = [
  {
    icon: "bi-patch-check-fill",
    title: "Best price guarantee",
    subtitle: "Find a lower price? We'll match it",
  },
  {
    icon: "bi-arrow-repeat",
    title: "Free cancellation",
    subtitle: "On most rooms",
  },
  {
    icon: "bi-headset",
    title: "24/7 customer support",
    subtitle: "We're here to help",
  },
];

export default function HotelGuestDetails({
  search,
  booking,
  guest,
  setGuest,
  contact,
  setContact,
  promo,
  setPromo,
}) {
  const navigate = useNavigate();
  const { countries } = useCountries();
  const [touched, setTouched] = useState({});

  if (!booking.hotel) return <Navigate to="/hotels" replace />;

  const handleBlur = (fieldKey) => {
    setTouched((prev) => ({ ...prev, [fieldKey]: true }));
  };

  const isFieldInvalid = (key, value) => {
    return touched[`guest-${key}`] && (!value || !value.trim());
  };

  const isContactInvalid = (key, value) => {
    if (!touched[`contact-${key}`]) return false;
    if (key === "email") return !/\S+@\S+\.\S+/.test(value);
    if (key === "phone") return value.length < 10;
    return false;
  };

  // Presentational only: lets a field show a confirmation check once it
  // holds a valid value. Does not affect validation or submit behaviour.
  const isGuestFieldValid = (key, value) => Boolean(value && value.trim());
  const isContactFieldValid = (key, value) => {
    if (key === "email") return /\S+@\S+\.\S+/.test(value || "");
    if (key === "phone") return (value || "").length >= 10;
    return false;
  };

  const valid =
    Boolean(guest?.title) &&
    Boolean(guest?.first?.trim()) &&
    Boolean(guest?.last?.trim()) &&
    /\S+@\S+\.\S+/.test(contact?.email || "") &&
    Boolean((contact?.phone || "").length >= 10);

  const continueToReview = () => {
    if (!valid) {
      setTouched({
        "guest-title": true,
        "guest-first": true,
        "guest-last": true,
        "contact-phone": true,
        "contact-email": true,
      });
      return;
    }
    navigate("/hotel-review");
  };

  return (
    <div className="sb-app-bg">
      <Header />
      <Stepper steps={HOTEL_STEPS} currentStep={1} />

      <main className="sb-checkout">
        <div className="sb-checkout-main">
          <div className="sb-page-heading">
            <span className="sb-page-heading-icon">
              <i className="bi bi-person-circle" />
            </span>
            <div>
              <h1>Guest details</h1>
              <p className="sb-subtitle">
                Tell us who is staying, we will use this to confirm your
                reservation.
              </p>
            </div>
          </div>

          <section className="sb-review-card">
            {/* Top Layout: Image on top left, Title, Rating, Info and Amenities organized on top */}
            <div className="sb-hotel-review-header-top" style={{ display: "flex", gap: "16px", padding: "16px" }}>
              <div className="sb-hotel-thumb" style={{ minWidth: "120px", width: "120px", height: "120px", borderRadius: "8px", overflow: "hidden" }}>
                <img
                  src={booking.hotel.images?.[0]}
                  alt={booking.hotel.name}
                  className="sb-hotel-thumb-img"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>

              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "6px" }}>
                <div className="sb-review-title" style={{ padding: 0, border: "none" }}>
                  <div>
                    <span style={{ fontSize: "1.15rem", fontWeight: "bold" }}>{booking.hotel.name}</span>
                    <div className="sb-hotel-rating">
                      {Array.from({ length: booking.hotel.stars || 0 }).map(
                        (_, i) => (
                          <i key={i} className="bi bi-star-fill" />
                        ),
                      )}
                    </div>
                    <small>
                      {booking.hotel.area}, {booking.hotel.city} &middot;{" "}
                      {dateLabel(search.checkIn)} to {dateLabel(search.checkOut)}
                    </small>
                  </div>
                  <em>{booking.hotel.room}</em>
                </div>

                <div className="sb-hotel-stats-row" style={{ marginTop: "4px" }}>
                  <b>
                    <span className="sb-stat">
                      <i className="bi bi-door-open" />
                      {search.rooms} room{search.rooms > 1 ? "s" : ""}
                    </span>
                    <span className="sb-stat-sep">&middot;</span>
                    <span className="sb-stat">
                      <i className="bi bi-moon-stars-fill" />
                      {booking.nights} night{booking.nights > 1 ? "s" : ""}
                    </span>
                    <span className="sb-stat-sep">&middot;</span>
                    <span className="sb-stat">
                      <i className="bi bi-people-fill" />
                      {search.adults} adult{search.adults > 1 ? "s" : ""}
                      {search.children ? `, ${search.children} child` : ""}
                    </span>
                    <span className="sb-stat-sep">&middot;</span>
                    <span className="sb-stat">Rating {booking.hotel.rating}</span>
                  </b>
                </div>

                {/* Amenities integrated right in the top section */}
                <div className="sb-hotel-amenities" style={{ marginTop: "6px" }}>
                  {(booking.hotel.amenities || []).map((item) => (
                    <span key={item}>
                      <i className={`bi ${amenityIcon(item)}`} />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="sb-form-card sb-passengers-section">
            <div className="sb-form-heading">
              <span className="sb-icon">
                <i className="bi bi-person-badge" />
              </span>
              <div>
                <h2>Primary guest details</h2>
                <p>Use the same name that appears on a government ID.</p>
              </div>
            </div>

            <div className="sb-traveller">
              <div className="sb-form-grid sb-passenger-grid">
                <div
                  className={`sb-field ${isFieldInvalid("title", guest.title) ? "sb-error" : ""}`}
                >
                  <label>Title</label>
                  <div className="sb-input-wrap">
                    <select
                      value={guest.title || ""}
                      onChange={(e) =>
                        setGuest({ ...guest, title: e.target.value })
                      }
                      onBlur={() => handleBlur("guest-title")}
                    >
                      <option value="">Select</option>
                      <option value="Mr">Mr</option>
                      <option value="Ms">Ms</option>
                      <option value="Mrs">Mrs</option>
                    </select>
                    {isGuestFieldValid("title", guest.title) && (
                      <i className="bi bi-check-circle-fill sb-valid-icon" />
                    )}
                  </div>
                  {isFieldInvalid("title", guest.title) && (
                    <span className="error-text">Title is required</span>
                  )}
                </div>

                <div
                  className={`sb-field ${isFieldInvalid("first", guest.first) ? "sb-error" : ""}`}
                >
                  <label>First Name</label>
                  <div className="sb-input-wrap">
                    <input
                      value={guest.first || ""}
                      onChange={(e) =>
                        setGuest({ ...guest, first: e.target.value })
                      }
                      onBlur={() => handleBlur("guest-first")}
                      placeholder="As on ID"
                    />
                    {isGuestFieldValid("first", guest.first) && (
                      <i className="bi bi-check-circle-fill sb-valid-icon" />
                    )}
                  </div>
                  {isFieldInvalid("first", guest.first) && (
                    <span className="error-text">First name is required</span>
                  )}
                </div>

                <div
                  className={`sb-field ${isFieldInvalid("last", guest.last) ? "sb-error" : ""}`}
                >
                  <label>Last Name</label>
                  <div className="sb-input-wrap">
                    <input
                      value={guest.last || ""}
                      onChange={(e) =>
                        setGuest({ ...guest, last: e.target.value })
                      }
                      onBlur={() => handleBlur("guest-last")}
                      placeholder="As on ID"
                    />
                    {isGuestFieldValid("last", guest.last) && (
                      <i className="bi bi-check-circle-fill sb-valid-icon" />
                    )}
                  </div>
                  {isFieldInvalid("last", guest.last) && (
                    <span className="error-text">Last name is required</span>
                  )}
                </div>
              </div>
            </div>

            <div className="sb-contact sb-detail-panel">
              <h3>Booking updates will be sent to</h3>
              <div className="sb-form-grid sb-contact-grid">
                <div
                  className={`sb-field sb-contact-inline ${isContactInvalid("phone", contact.phone) ? "sb-error" : ""}`}
                >
                  <label>Country Code &amp; Mobile Number</label>
                  <div className="sb-contact-row">
                    <select
                      value={contact.countryCode || "+91"}
                      onChange={(e) =>
                        setContact({ ...contact, countryCode: e.target.value })
                      }
                      className="sb-country-code"
                    >
                      {countries.map((c) => (
                        <option key={c.cca2 + (c.dialCode || "")} value={c.dialCode || "+91"}>
                          {c.flag ? `${c.flag} ` : ""}{c.dialCode} ({c.cca3 || c.cca2})
                        </option>
                      ))}
                    </select>
                    <div className="sb-input-wrap sb-input-wrap-grow">
                      <input
                        type="tel"
                        maxLength="10"
                        value={contact.phone || ""}
                        onChange={(e) =>
                          setContact({
                            ...contact,
                            phone: e.target.value.replace(/\D/g, ""),
                          })
                        }
                        onBlur={() => handleBlur("contact-phone")}
                        placeholder="10-digit number"
                        className="sb-phone-input"
                      />
                      {isContactFieldValid("phone", contact.phone) && (
                        <i className="bi bi-check-circle-fill sb-valid-icon" />
                      )}
                    </div>
                  </div>
                  {isContactInvalid("phone", contact.phone) && (
                    <span className="error-text">
                      Enter a valid 10-digit phone number
                    </span>
                  )}
                </div>

                <div
                  className={`sb-field ${isContactInvalid("email", contact.email) ? "sb-error" : ""}`}
                >
                  <label>Email Address</label>
                  <div className="sb-input-wrap">
                    <input
                      type="email"
                      value={contact.email || ""}
                      onChange={(e) =>
                        setContact({ ...contact, email: e.target.value })
                      }
                      onBlur={() => handleBlur("contact-email")}
                      placeholder="you@example.com"
                    />
                    {isContactFieldValid("email", contact.email) && (
                      <i className="bi bi-check-circle-fill sb-valid-icon" />
                    )}
                  </div>
                  {isContactInvalid("email", contact.email) && (
                    <span className="error-text">
                      Enter a valid email address
                    </span>
                  )}
                </div>
              </div>
              <p className="sb-privacy-note">
                <i className="bi bi-shield-lock-fill" />
                Your information is secure and will only be used for this
                booking.
              </p>
            </div>
          </section>
        </div>

        <div className="sb-checkout-side">
          <PriceSummary type="hotel" search={search} booking={booking} promo={promo} />

          <div className="sb-promo">
            <b>Have a promo code?</b>
            <div>
              <input placeholder="Enter code (e.g. HOTEL500)" />
              <button onClick={() => setPromo(true)}>
                {promo ? "Applied" : "Apply"}
              </button>
            </div>
            {promo && (
              <small>
                <i className="bi bi-check-circle-fill" /> HOTEL500 applied
              </small>
            )}
          </div>

          <button
            className="sb-primary sb-pay-continue"
            onClick={continueToReview}
          >
            Continue to review <i className="bi bi-arrow-right" />
          </button>
          {!valid && (
            <small className="sb-form-note">
              Complete guest and contact details to continue.
            </small>
          )}
          <small className="sb-secure-note">
            <i className="bi bi-lock-fill" /> You won&apos;t be charged yet
          </small>
        </div>
      </main>

      <section className="sb-trust-bar">
        {TRUST_ITEMS.map((item) => (
          <div className="sb-trust-item" key={item.title}>
            <span className="sb-trust-icon">
              <i className={`bi ${item.icon}`} />
            </span>
            <div>
              <b>{item.title}</b>
              <p>{item.subtitle}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}