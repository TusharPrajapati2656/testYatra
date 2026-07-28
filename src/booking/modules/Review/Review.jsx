import { useState,useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { money, FLIGHT_STEPS, maskDobInput, parseDobDisplay } from "../../shared/bookingData";
import { NATIONALITIES, COUNTRY_CODES } from "../../../constants/countries";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";
import ItineraryCard from "../ItineraryCard/ItineraryCard";
import api from "../../../services/api";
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
  setQuoteId,

}) {
  const navigate = useNavigate();



const [fareQuote, setFareQuote] = useState(null);
  const [fareQuoteLoading, setFareQuoteLoading] = useState(true);
  const [priceChanged, setPriceChanged] = useState(false);

  useEffect(() => {
    if (!booking.flight?.resultIndex) return;
    setFareQuoteLoading(true);
    api.get("/api/flights/fare-quote", {
      params: { resultIndex: booking.flight.resultIndex, traceId: booking.flight.traceId },
    }).then(({ data }) => {
      setFareQuote(data);
      setPriceChanged(Boolean(data.isPriceChanged));
    }).catch(() => setFareQuote(null)).finally(() => setFareQuoteLoading(false));
  }, [booking.flight]);

  useEffect(() => {
    if (!booking.flight?.resultIndex || priceChanged) return;
    const quoteRequests = [api.post("/api/fees/quote", {
      bookingType: "flight", scope: "global", resultIndex: booking.flight.resultIndex,
      traceId: booking.flight.traceId, adults: search.adults,
    })];
    if (search.tripType === "round" && booking.flight.returnResultIndex) {
      quoteRequests.push(api.post("/api/fees/quote", {
        bookingType: "flight", scope: "global", resultIndex: booking.flight.returnResultIndex,
        traceId: booking.flight.returnTraceId || booking.flight.traceId, adults: search.adults,
      }));
    }
    Promise.all(quoteRequests)
      .then((responses) => setQuoteId({ ...responses[0].data, returnQuoteId: responses[1]?.data?.quoteId }))
      .catch(() => setQuoteId(null));
  }, [booking.flight, priceChanged, search.adults, setQuoteId]);



  const [touched, setTouched] = useState({});
  const [showFlightDetail, setShowFlightDetail] = useState(false);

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

  const isDobInvalid = (index, value) => {
    if (!touched[`traveller-${index}-dateOfBirth`]) return false;
    return !parseDobDisplay(value || "");
  };

  const isValid = () => {
    const travellersValid = travellers.every(
      (t) =>
        t.first?.trim() &&
        t.last?.trim() &&
        t.gender &&
        t.nationality &&
        parseDobDisplay(t.dateOfBirth || ""),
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
                <ItineraryCard search={search} booking={booking} />
              </div>
            </div>
          )}

          {fareQuoteLoading && (
            <p className="sb-subtitle" role="status">Reconfirming the live fare...</p>
          )}
          {priceChanged && fareQuote && (
            <div className="sb-error" role="alert">
              The airline fare has changed to {money(fareQuote.price || fareQuote.fare?.PublishedFare || 0)}. Please review the updated fare before continuing.
            </div>
          )}
          {!fareQuoteLoading && !fareQuote && (
            <div className="sb-error" role="alert">
              We could not reconfirm this fare. Please go back and select the flight again.
            </div>
          )}

          <section className="sb-form-card sb-passengers-section">
            <div className="sb-form-heading">
              <span className="sb-icon">
                <i className="bi bi-people" />
              </span>
              <div>
                <h2>Enter Passenger Details</h2>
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

            {travellers.map((t, i) => (
              <div className="sb-traveller" key={i}>
                <div className="sb-traveller-head">
                  <span className="sb-icon">
                    <i className="bi bi-person-vcard" />
                  </span>
                  <div>
                    <h3>Adult {i + 1}</h3>
                    <p>Passenger Information</p>
                  </div>
                </div>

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

                  {/* Gender */}
                  <div
                    className={`sb-field ${isFieldInvalid(i, "gender", t.gender) ? "sb-error" : ""}`}
                  >
                    <label>Gender</label>
                    <select
                      value={t.gender || ""}
                      onChange={(e) =>
                        updateTraveller(i, "gender", e.target.value)
                      }
                      onBlur={() => handleBlur(`traveller-${i}-gender`)}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    {isFieldInvalid(i, "gender", t.gender) && (
                      <span className="error-text">Please select gender</span>
                    )}
                  </div>

                  {/* Date of Birth — required by the airline for ticketing */}
                  <div
                    className={`sb-field ${isDobInvalid(i, t.dateOfBirth) ? "sb-error" : ""}`}
                  >
                    <label>Date of Birth</label>
                    <input
                      value={t.dateOfBirth || ""}
                      onChange={(e) =>
                        updateTraveller(i, "dateOfBirth", maskDobInput(e.target.value))
                      }
                      onBlur={() => handleBlur(`traveller-${i}-dateOfBirth`)}
                      placeholder="DD-MM-YYYY"
                      inputMode="numeric"
                      maxLength={10}
                    />
                    {isDobInvalid(i, t.dateOfBirth) && (
                      <span className="error-text">Enter a valid date of birth</span>
                    )}
                  </div>

                  {/* Nationality */}
                  <div
                    className={`sb-field ${isFieldInvalid(i, "nationality", t.nationality) ? "sb-error" : ""}`}
                  >
                    <label>Nationality / Country</label>
                    <select
                      value={t.nationality || ""}
                      onChange={(e) =>
                        updateTraveller(i, "nationality", e.target.value)
                      }
                      onBlur={() => handleBlur(`traveller-${i}-nationality`)}
                    >
                      <option value="">Select Country</option>
                      {NATIONALITIES.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                    {isFieldInvalid(i, "nationality", t.nationality) && (
                      <span className="error-text">
                        Please select nationality
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Contact Details */}
            <div className="sb-contact sb-detail-panel">
              <h3>Booking updates will be sent to</h3>
              {/* <div className="sb-form-grid sb-contact-grid">
                <div
                  className={`sb-field ${isContactInvalid("phone", contact.phone) ? "sb-error" : ""}`}
                >
                  <label>Country</label>
                  <div className="sb-phone">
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
                  </div>
                  <div>
                    <label htmlFor="phone">Mobile Number</label>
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
                  />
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
                  <input
                    type="email"
                    value={contact.email || ""}
                    onChange={(e) =>
                      setContact({ ...contact, email: e.target.value })
                    }
                    onBlur={() => handleBlur("contact-email")}
                    placeholder="you@example.com"
                  />
                  {isContactInvalid("email", contact.email) && (
                    <span className="error-text">
                      Enter a valid email address
                    </span>
                  )}
                </div>
              </div> */}
              <div className="sb-form-grid sb-contact-grid">
                {/* Country Code + Mobile Number + Email - All in one line */}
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

                    {/* <label htmlFor="phone">Mobile Number</label> */}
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
                  </div>

                  {isContactInvalid("phone", contact.phone) && (
                    <span className="error-text">
                      Enter a valid 10-digit phone number
                    </span>
                  )}
                </div>

                {/* Email - Same line mein */}
                <div
                  className={`sb-field sb-email-inline ${isContactInvalid("email", contact.email) ? "sb-error" : ""}`}
                >
                  <label>Email Address</label>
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
            </div>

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
                  <b>Add GST details</b>
                  <small>Use company GSTIN for business travel</small>
                </div>
                <em className="sb-badge">
                  {gst.enabled ? "Enabled" : "Optional"}
                </em>
              </label>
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
            disabled={!isValid() || fareQuoteLoading || !fareQuote || priceChanged}
            onClick={() => navigate("/seats")}
          >
            {priceChanged ? "Confirm updated fare above" : "Continue to seat selection"} <i className="bi bi-arrow-right" />
          </button>
        </div>
      </main>
    </div>
  );
}
