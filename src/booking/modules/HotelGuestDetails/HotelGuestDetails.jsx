import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { dateLabel, HOTEL_STEPS } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";
import "./HotelGuestDetails.css";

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

// Real per-room/hotel fields derived into short badges — no fabricated
// amenities list (the real Hotel object's `amenities` array is always empty).
function realFeatureTags(hotel, room) {
  const tags = [];
  if (hotel?.category) tags.push(hotel.category);
  if (room?.mealType) tags.push(room.mealType);
  if (room?.isRefundable) tags.push("Free Cancellation");
  return tags;
}

export default function HotelGuestDetails({
  search,
  booking,
  guest,
  setGuest,
  contact,
  setContact,
  gst,
  setGst,
  promo,
  setPromo,
}) {
  const navigate = useNavigate();
  const [touched, setTouched] = useState({});

  if (!booking.hotel) return <Navigate to="/hotels" replace />;

  const panRequired = !!booking.prebook?.panMandatory;
  const gstAllowed = !!booking.prebook?.gstAllowed;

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
    guest.title &&
    guest.first?.trim() &&
    guest.last?.trim() &&
    (!panRequired || guest.pan?.trim()) &&
    /\S+@\S+\.\S+/.test(contact.email) &&
    contact.phone?.length >= 10;

  const continueToReview = () => {
    if (!valid) {
      setTouched({
        "guest-title": true,
        "guest-first": true,
        "guest-last": true,
        "guest-pan": true,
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
            <div className="sb-review-title">
              <div>
                <span>{booking.hotel.name}</span>
                <div className="sb-hotel-rating">
                  {Array.from({ length: booking.hotel.starRating || 0 }).map(
                    (_, i) => (
                      <i key={i} className="bi bi-star-fill" />
                    ),
                  )}
                </div>
                <small>
                  {booking.hotel.location} &middot; {dateLabel(search.checkIn)} to{" "}
                  {dateLabel(search.checkOut)}
                </small>
              </div>
              <em>{booking.room?.name}</em>
            </div>
            <div className="sb-hotel-review-body">
              <div className="sb-hotel-thumb">
                <img
                  src={booking.hotel.imageUrl}
                  alt={booking.hotel.name}
                  className="sb-hotel-thumb-img"
                />
              </div>
              <div>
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
                </b>
                <p>
                  <span className="sb-stat">
                    <i className="bi bi-people-fill" />
                    {search.adults} adult{search.adults > 1 ? "s" : ""}
                    {search.children ? `, ${search.children} child` : ""}
                  </span>
                  {booking.hotel.rating > 0 && (
                    <>
                      <span className="sb-stat-sep">&middot;</span>
                      <span className="sb-stat">Rating {booking.hotel.rating}</span>
                    </>
                  )}
                </p>
                <div className="sb-hotel-amenities">
                  {realFeatureTags(booking.hotel, booking.room).map((item) => (
                    <span key={item}>
                      <i className="bi bi-check2-circle" />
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

                {panRequired && (
                  <div
                    className={`sb-field ${isFieldInvalid("pan", guest.pan) ? "sb-error" : ""}`}
                  >
                    <label>PAN Number</label>
                    <div className="sb-input-wrap">
                      <input
                        value={guest.pan || ""}
                        onChange={(e) => setGuest({ ...guest, pan: e.target.value.toUpperCase() })}
                        onBlur={() => handleBlur("guest-pan")}
                        placeholder="ABCDE1234F"
                        maxLength={10}
                      />
                      {isGuestFieldValid("pan", guest.pan) && (
                        <i className="bi bi-check-circle-fill sb-valid-icon" />
                      )}
                    </div>
                    {isFieldInvalid("pan", guest.pan) && (
                      <span className="error-text">
                        PAN is required for this hotel&apos;s rate plan
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {gstAllowed && (
              <div className={`sb-gst-panel ${gst.enabled ? "selected" : ""}`}>
                <label className="sb-gst-toggle">
                  <input
                    type="checkbox"
                    checked={gst.enabled || false}
                    onChange={(e) => setGst({ ...gst, enabled: e.target.checked })}
                  />
                  <span className="sb-icon">
                    <i className="bi bi-receipt-cutoff" />
                  </span>
                  <div className="sb-gst-info">
                    <b>
                      Add GST details <span className="sb-gst-optional">(Optional)</span>
                    </b>
                    <small>Use company GSTIN for business travel</small>
                  </div>
                  <em className="sb-badge">{gst.enabled ? "Enabled" : "Optional"}</em>
                </label>

                {gst.enabled && (
                  <div className="sb-form-grid sb-gst-fields">
                    <div className="sb-field">
                      <label>Company Name</label>
                      <input
                        type="text"
                        placeholder="Enter company name"
                        value={gst.company || ""}
                        onChange={(e) => setGst({ ...gst, company: e.target.value })}
                      />
                    </div>
                    <div className="sb-field">
                      <label>GST Registration Number</label>
                      <input
                        type="text"
                        placeholder="Enter GSTIN"
                        value={gst.number || ""}
                        onChange={(e) => setGst({ ...gst, number: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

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
                      <option value="+91">+91 IND</option>
                      <option value="+1">+1 USA</option>
                      <option value="+44">+44 UK</option>
                      <option value="+971">+971 UAE</option>
                      <option value="+977">+977 NEP</option>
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
              <input
                placeholder="Enter coupon code"
                value={promo}
                onChange={(e) => setPromo(e.target.value.toUpperCase())}
              />
            </div>
            {promo && (
              <small>
                <i className="bi bi-info-circle-fill" /> Applied at payment — checked when
                you pay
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
