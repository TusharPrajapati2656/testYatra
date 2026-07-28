import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { money, FLIGHT_STEPS } from "../../shared/bookingData";
import { COUNTRY_CODES } from "../../../constants/countries";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";
import ItineraryCard from "../ItineraryCard/ItineraryCard";
import "./Review.css";

export default function Review({
  search,
  booking,
  travellers,
  setTravellers,
  contact,
  setContact,
  gst,
  setGst,
  insurance,
  setInsurance,
  promo,
}) {
  const navigate = useNavigate();
  const [touched, setTouched] = useState({});
  const [showFlightDetail, setShowFlightDetail] = useState(false);
  // Traveller cards reveal progressively — only the first is shown until
  // "Add New Adult" is tapped, up to the fixed count the search already set.
  const [expandedCount, setExpandedCount] = useState(1);

  if (!booking.flight) return <Navigate to="/flights" replace />;

  const updateTraveller = (i, key, value) => {
    setTravellers(
      travellers.map((t, idx) => (idx === i ? { ...t, [key]: value } : t)),
    );
  };

  const handleBlur = (fieldKey) => {
    setTouched((prev) => ({ ...prev, [fieldKey]: true }));
  };

  // Field validation helpers
  const isFieldInvalid = (index, key, value) => {
    return touched[`traveller-${index}-${key}`] && (!value || !value.trim());
  };

  const isContactInvalid = (key, value) => {
    if (!touched[`contact-${key}`]) return false;
    if (key === "email") return !/\S+@\S+\.\S+/.test(value);
    if (key === "phone") return value.length < 10;
    return false;
  };

  const isValid = () => {
    const travellersValid = travellers.every(
      (t) => t.first?.trim() && t.last?.trim() && t.gender,
    );
    const contactValid =
      /\S+@\S+\.\S+/.test(contact.email) && contact.phone.length >= 10;
    return travellersValid && contactValid;
  };

  return (
    <div className="sb-app-bg">
      <Header />
      <Stepper steps={FLIGHT_STEPS} currentStep={1} />

      <main className="sb-checkout">
        <div className="sb-checkout-main">
          <h1>Review your trip</h1>
          <p className="sb-subtitle">Almost there—confirm the details below.</p>

          {showFlightDetail && (
            <div
              className="sb-modal-backdrop"
              onMouseDown={() => setShowFlightDetail(false)}
            >
              <div
                className="sb-flight-detail-modal"
                onMouseDown={(e) => e.stopPropagation()}
              >
                <div className="sb-modal-head">
                  <h2>Your Flight</h2>
                  <button
                    onClick={() => setShowFlightDetail(false)}
                    aria-label="Close"
                  >
                    <i className="bi bi-x-lg" />
                  </button>
                </div>
                <ItineraryCard search={search} booking={booking} label={booking.returnFlight ? "Departure" : undefined} />
                {booking.returnFlight && (
                  <ItineraryCard
                    search={search}
                    booking={booking}
                    flight={booking.returnFlight}
                    fare={booking.returnFare}
                    label="Return"
                  />
                )}
              </div>
            </div>
          )}

          <section className="sb-form-card sb-passengers-section">
            <div className="sb-form-heading">
              <span className="sb-icon">
                <i className="bi bi-people" />
              </span>
              <div>
                <h2>Traveller Details</h2>
                <p>Details must match government ID exactly</p>
              </div>
              <button
                type="button"
                className="sb-your-flight-icon"
                onClick={() => setShowFlightDetail(true)}
                aria-label="View your flight details"
                title="Your flight"
              >
                <i className="bi bi-airplane-engines" /> Your flight
              </button>
            </div>

            <div className="sb-traveller-summary-head">
              <span className="sb-icon justify-content-center">
                <i className="bi bi-person-fill" />
              </span>
              <div>
                <h3>Adult (12 yrs+)</h3>
              </div>
              <em className="sb-traveller-count">
                {expandedCount}/{travellers.length} added
              </em>
            </div>
            <div className="sb-traveller-id-notice">
              <b>Important:</b> Enter name as mentioned on your passport or
              Government approved IDs.
            </div>

            {travellers.slice(0, expandedCount).map((t, i) => (
              <div className="sb-traveller sb-traveller-card" key={i}>
                <label className="sb-traveller-checkbox">
                  <input
                    type="checkbox"
                    checked={!!(t.first?.trim() && t.last?.trim() && t.gender)}
                    readOnly
                  />
                  <b>Adult {i + 1}</b>
                </label>

                <div className="sb-form-grid sb-passenger-grid">
                  {/* First Name */}
                  <div
                    className={`sb-field ${isFieldInvalid(i, "first", t.first) ? "sb-error" : ""}`}
                  >
                    <label>First Name</label>
                    <input
                      value={t.first || ""}
                      onChange={(e) =>
                        updateTraveller(i, "first", e.target.value)
                      }
                      onBlur={() => handleBlur(`traveller-${i}-first`)}
                      placeholder="As on ID"
                    />
                    {isFieldInvalid(i, "first", t.first) && (
                      <span className="error-text">First name is required</span>
                    )}
                  </div>

                  {/* Last Name */}
                  <div
                    className={`sb-field ${isFieldInvalid(i, "last", t.last) ? "sb-error" : ""}`}
                  >
                    <label>Last Name</label>
                    <input
                      value={t.last || ""}
                      onChange={(e) =>
                        updateTraveller(i, "last", e.target.value)
                      }
                      onBlur={() => handleBlur(`traveller-${i}-last`)}
                      placeholder="As on ID"
                    />
                    {isFieldInvalid(i, "last", t.last) && (
                      <span className="error-text">Last name is required</span>
                    )}
                  </div>

                  {/* Gender — the real backend only accepts Male/Female
                      (TekTravels Gender: 1 | 2), so this toggle no longer
                      offers "Other" the way the old dropdown silently did
                      (it mapped to Male behind the scenes). */}
                  <div
                    className={`sb-field sb-gender-field ${isFieldInvalid(i, "gender", t.gender) ? "sb-error" : ""}`}
                  >
                    <label>Gender</label>
                    <div className="sb-segmented sb-segmented--2">
                      <button
                        type="button"
                        className={t.gender === "Male" ? "active" : ""}
                        onClick={() => {
                          updateTraveller(i, "gender", "Male");
                          handleBlur(`traveller-${i}-gender`);
                        }}
                      >
                        Male
                      </button>
                      <button
                        type="button"
                        className={t.gender === "Female" ? "active" : ""}
                        onClick={() => {
                          updateTraveller(i, "gender", "Female");
                          handleBlur(`traveller-${i}-gender`);
                        }}
                      >
                        Female
                      </button>
                    </div>
                    {isFieldInvalid(i, "gender", t.gender) && (
                      <span className="error-text">Please select gender</span>
                    )}
                  </div>
                </div>

                {/* Contact details are per-booking, not per-passenger — the
                    airline's Book API only takes one contact (lead pax), so
                    this only appears on Adult 1. */}
                {i === 0 && (
                  <div className="sb-form-grid sb-contact-grid sb-traveller-contact">
                    <div
                      className={`sb-field sb-contact-inline ${isContactInvalid("phone", contact.phone) ? "sb-error" : ""}`}
                    >
                      <label>Country Code</label>
                      <div className="sb-contact-row">
                        <select
                          value={contact.countryCode || "+91"}
                          onChange={(e) =>
                            setContact({ ...contact, countryCode: e.target.value })
                          }
                          className="sb-country-code"
                        >
                          {COUNTRY_CODES.map((c) => (
                            <option key={`${c.code}-${c.iso}`} value={c.code}>
                              {c.code} {c.iso}
                            </option>
                          ))}
                        </select>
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
                          placeholder="Mobile No"
                          className="sb-phone-input"
                        />
                      </div>
                      {isContactInvalid("phone", contact.phone) && (
                        <span className="error-text">
                          Enter a valid 10-digit phone number
                        </span>
                      )}
                    </div>

                    <div
                      className={`sb-field sb-email-inline ${isContactInvalid("email", contact.email) ? "sb-error" : ""}`}
                    >
                      <label>Email</label>
                      <input
                        type="email"
                        value={contact.email || ""}
                        onChange={(e) =>
                          setContact({ ...contact, email: e.target.value })
                        }
                        onBlur={() => handleBlur("contact-email")}
                        placeholder="you@example.com"
                        className="sb-email-input"
                      />
                      {isContactInvalid("email", contact.email) && (
                        <span className="error-text">
                          Enter a valid email address
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {expandedCount < travellers.length && (
              <button
                type="button"
                className="sb-add-traveller-btn"
                onClick={() =>
                  setExpandedCount((c) => Math.min(c + 1, travellers.length))
                }
              >
                <i className="bi bi-plus-circle" /> Add New Adult
              </button>
            )}

            {/* GST */}
            <div className={`sb-gst-panel ${gst.enabled ? "selected" : ""}`}>
              <label className="sb-gst-toggle">
                <input
                  type="checkbox"
                  checked={gst.enabled || false}
                  onChange={(e) =>
                    setGst({ ...gst, enabled: e.target.checked })
                  }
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
                <em className="sb-badge">
                  {gst.enabled ? "Enabled" : "Optional"}
                </em>
              </label>

              {gst.enabled && (
                <div className="sb-form-grid sb-gst-fields">
                  <div className="sb-field">
                    <label 
                      className="text-white">Company Name</label>
                    <input
                      type="text"
                      placeholder="Enter company name"
                      value={gst.company || ""}
                      onChange={(e) => setGst({ ...gst, company: e.target.value })}
                    />
                  </div>
                  <div className="sb-field">
                    <label 
                      className="text-white">GST Registration Number</label>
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
          </section>

          <label className={`sb-insurance ${insurance ? "selected" : ""}`}>
            <input
              type="checkbox"
              checked={insurance || false}
              onChange={(e) => setInsurance(e.target.checked)}
            />
            <i className="bi bi-shield-check sb-insurance-icon" />
            <span className="sb-insurance-info">
              <b>Travel worry-free for {money(249 * search.adults)}</b>
              <small>Medical emergencies, trip delays & baggage loss</small>
            </span>
            <em className="sb-badge">{insurance ? "Added" : "Add"}</em>
          </label>
        </div>

        <div className="sb-checkout-side">
          <PriceSummary
            type="flight"
            search={search}
            booking={booking}
            insurance={insurance}
            promo={promo}
          />

          <button
            className="sb-primary sb-pay-continue"
            disabled={!isValid()}
            onClick={() => navigate("/seats")}
          >
            Continue to seat selection <i className="bi bi-arrow-right" />
          </button>
        </div>
      </main>
    </div>
  );
}
