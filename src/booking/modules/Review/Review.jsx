import { useState, useEffect, useMemo } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { money, FLIGHT_STEPS } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";
import ItineraryCard from "../ItineraryCard/ItineraryCard";
import api from "../../../services/api";
import { useCountries } from "../../../hooks/useCountries";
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
  const { countries } = useCountries();

  const effectiveBooking = useMemo(() => {
    if (booking?.flight) return booking;
    try {
      const stored = sessionStorage.getItem("yt_flight_booking");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.flight) return parsed;
      }
    } catch {}
    return booking;
  }, [booking]);

  const [fareQuote, setFareQuote] = useState(null);
  const [fareQuoteLoading, setFareQuoteLoading] = useState(true);
  const [priceChanged, setPriceChanged] = useState(false);

  useEffect(() => {
    if (!effectiveBooking.flight?.resultIndex) return;
    setFareQuoteLoading(true);
    api.get("/api/flights/fare-quote", {
      params: { resultIndex: effectiveBooking.flight.resultIndex, traceId: effectiveBooking.flight.traceId },
    }).then(({ data }) => {
      setFareQuote(data);
      setPriceChanged(Boolean(data.isPriceChanged));
    }).catch(() => setFareQuote({ price: effectiveBooking.flight?.price || 0 })).finally(() => setFareQuoteLoading(false));
  }, [effectiveBooking.flight]);

  useEffect(() => {
    if (!effectiveBooking.flight?.resultIndex || priceChanged) return;
    const quoteRequests = [api.post("/api/fees/quote", {
      bookingType: "flight", scope: "global", resultIndex: effectiveBooking.flight.resultIndex,
      traceId: effectiveBooking.flight.traceId, adults: search.adults,
    })];
    if (search.tripType === "round" && effectiveBooking.flight.returnResultIndex) {
      quoteRequests.push(api.post("/api/fees/quote", {
        bookingType: "flight", scope: "global", resultIndex: effectiveBooking.flight.returnResultIndex,
        traceId: effectiveBooking.flight.returnTraceId || effectiveBooking.flight.traceId, adults: search.adults,
      }));
    }
    Promise.all(quoteRequests)
      .then((responses) => setQuoteId({ ...responses[0].data, returnQuoteId: responses[1]?.data?.quoteId }))
      .catch(() => setQuoteId(null));
  }, [effectiveBooking.flight, priceChanged, search.adults, setQuoteId]);

  const [touched, setTouched] = useState({});
  const [valError, setValError] = useState(false);

  // Synchronize travellers array with search.adults
  useEffect(() => {
    const requiredCount = search.adults || 1;
    if (travellers.length < requiredCount) {
      const diff = requiredCount - travellers.length;
      const extras = Array.from({ length: diff }, () => ({
        title: "Mr",
        gender: "Male",
        first: "",
        last: "",
        dateOfBirth: "",
        nationality: "India",
      }));
      setTravellers([...travellers, ...extras]);
    }
  }, [search.adults, travellers, setTravellers]);

  if (!effectiveBooking.flight) return <Navigate to="/flights" replace />;

  const quickFillDemoData = () => {
    const updated = travellers.map((t, i) => ({
      ...t,
      title: t.gender === "Female" ? "Ms" : "Mr",
      gender: t.gender || (i % 2 === 0 ? "Male" : "Female"),
      first: t.first?.trim() || (i === 0 ? "Rahul" : `Passenger${i + 1}`),
      last: t.last?.trim() || "Sharma",
      nationality: t.nationality || "India",
    }));
    setTravellers(updated);
    setContact({
      ...contact,
      phone: contact.phone?.length >= 10 ? contact.phone : "9876543210",
      email: contact.email?.includes("@") ? contact.email : "user@example.com",
      countryCode: contact.countryCode || "+91",
    });
    setValError(false);
  };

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
    if (key === "email") return !/\S+@\S+\.\S+/.test(value || "");
    if (key === "phone") return (value || "").length < 10;
    return false;
  };

  const isValid = () => {
    const travellersValid = travellers.every(
      (t) => t.first?.trim() && t.last?.trim() && t.gender && t.nationality,
    );
    const contactValid =
      /\S+@\S+\.\S+/.test(contact.email || "") && (contact.phone || "").length >= 10;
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

          <ItineraryCard search={search} booking={effectiveBooking} />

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
            <div className="sb-form-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", gap: "1.2rem", alignItems: "center" }}>
                <div className="sb-icon-badge">
                  <i className="bi bi-people-fill" />
                </div>
                <div>
                  <h2>Passenger Details</h2>
                  <p className="sb-subtitle-text">
                    Ensure names &amp; details match official government photo ID
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="sb-primary"
                style={{ fontSize: "1.1rem", padding: "0.5rem 1rem", background: "#e0f2fe", color: "#0284c7", border: "1px solid #bae6fd" }}
                onClick={quickFillDemoData}
              >
                ⚡ Fill Demo Details
              </button>
            </div>

            {travellers.map((t, i) => (
              <div className="sb-traveller-card" key={i}>
                <div className="sb-traveller-head">
                  <span className="sb-passenger-number">
                    <i className="bi bi-person-fill" /> Adult {i + 1}
                  </span>
                  <span className="sb-badge-tag">Primary Details</span>
                </div>

                <div className="sb-form-grid sb-passenger-grid">
                  {/* First Name */}
                  <div className={`sb-field ${isFieldInvalid(i, "first", t.first) ? "sb-error" : ""}`}>
                    <label htmlFor={`first-${i}`}>
                      First Name <span className="req">*</span>
                    </label>
                    <input
                      id={`first-${i}`}
                      type="text"
                      value={t.first || ""}
                      onChange={(e) => updateTraveller(i, "first", e.target.value)}
                      onBlur={() => handleBlur(`traveller-${i}-first`)}
                      placeholder="e.g. Rahul"
                      autoComplete="given-name"
                    />
                    {isFieldInvalid(i, "first", t.first) && (
                      <span className="error-text">
                        <i className="bi bi-exclamation-circle" /> First name is required
                      </span>
                    )}
                  </div>

                  {/* Last Name */}
                  <div className={`sb-field ${isFieldInvalid(i, "last", t.last) ? "sb-error" : ""}`}>
                    <label htmlFor={`last-${i}`}>
                      Last Name <span className="req">*</span>
                    </label>
                    <input
                      id={`last-${i}`}
                      type="text"
                      value={t.last || ""}
                      onChange={(e) => updateTraveller(i, "last", e.target.value)}
                      onBlur={() => handleBlur(`traveller-${i}-last`)}
                      placeholder="e.g. Sharma"
                      autoComplete="family-name"
                    />
                    {isFieldInvalid(i, "last", t.last) && (
                      <span className="error-text">
                        <i className="bi bi-exclamation-circle" /> Last name is required
                      </span>
                    )}
                  </div>

                  {/* Gender */}
                  <div className={`sb-field ${isFieldInvalid(i, "gender", t.gender) ? "sb-error" : ""}`}>
                    <label htmlFor={`gender-${i}`}>
                      Gender <span className="req">*</span>
                    </label>
                    <div className="sb-select-wrapper">
                      <select
                        id={`gender-${i}`}
                        value={t.gender || ""}
                        onChange={(e) => updateTraveller(i, "gender", e.target.value)}
                        onBlur={() => handleBlur(`traveller-${i}-gender`)}
                      >
                        <option value="" disabled hidden>Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    {isFieldInvalid(i, "gender", t.gender) && (
                      <span className="error-text">
                        <i className="bi bi-exclamation-circle" /> Please select gender
                      </span>
                    )}
                  </div>

                  {/* Nationality - Dynamic from API */}
                  <div className={`sb-field ${isFieldInvalid(i, "nationality", t.nationality) ? "sb-error" : ""}`}>
                    <label htmlFor={`nationality-${i}`}>
                      Nationality / Country <span className="req">*</span>
                    </label>
                    <div className="sb-select-wrapper">
                      <select
                        id={`nationality-${i}`}
                        value={t.nationality || ""}
                        onChange={(e) => updateTraveller(i, "nationality", e.target.value)}
                        onBlur={() => handleBlur(`traveller-${i}-nationality`)}
                      >
                        <option value="" disabled hidden>Select Country</option>
                        {countries.map((c) => (
                          <option key={c.cca2} value={c.name}>
                            {c.flag ? `${c.flag} ` : ""}{c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {isFieldInvalid(i, "nationality", t.nationality) && (
                      <span className="error-text">
                        <i className="bi bi-exclamation-circle" /> Select nationality
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Contact Details */}
            <div className="sb-contact-card">
              <div className="sb-contact-header">
                <i className="bi bi-envelope-paper-fill" />
                <div>
                  <h3>Contact Details</h3>
                  <p>Your tickets and flight alerts will be sent here</p>
                </div>
              </div>

              <div className="sb-form-grid sb-contact-grid">
                {/* Mobile Number & Country Code - Dynamic from API */}
                <div className={`sb-field ${isContactInvalid("phone", contact.phone) ? "sb-error" : ""}`}>
                  <label>Mobile Number <span className="req">*</span></label>
                  <div className="sb-contact-row">
                    <select
                      value={contact.countryCode || "+91"}
                      onChange={(e) => setContact({ ...contact, countryCode: e.target.value })}
                      className="sb-country-code"
                    >
                      {countries.map((c) => (
                        <option key={c.cca2 + (c.dialCode || "")} value={c.dialCode || "+91"}>
                          {c.flag ? `${c.flag} ` : ""}{c.dialCode} ({c.cca3 || c.cca2})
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
                      placeholder="10-digit mobile number"
                      className="sb-phone-input"
                    />
                  </div>
                  {isContactInvalid("phone", contact.phone) && (
                    <span className="error-text">
                      <i className="bi bi-exclamation-circle" /> Enter a valid 10-digit number
                    </span>
                  )}
                </div>

                {/* Email */}
                <div className={`sb-field ${isContactInvalid("email", contact.email) ? "sb-error" : ""}`}>
                  <label>Email Address <span className="req">*</span></label>
                  <input
                    type="email"
                    value={contact.email || ""}
                    onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    onBlur={() => handleBlur("contact-email")}
                    placeholder="e.g. name@example.com"
                    className="sb-email-input"
                  />
                  {isContactInvalid("email", contact.email) && (
                    <span className="error-text">
                      <i className="bi bi-exclamation-circle" /> Enter a valid email address
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* GST Panel */}
            <div className={`sb-gst-panel ${gst.enabled ? "selected" : ""}`}>
              <label className="sb-gst-toggle">
                <input
                  type="checkbox"
                  checked={gst.enabled || false}
                  onChange={(e) => setGst({ ...gst, enabled: e.target.checked })}
                />
                <span className="sb-gst-custom-check">
                  <i className="bi bi-check-lg" />
                </span>
                <div className="sb-gst-info">
                  <div className="sb-gst-title-row">
                    <b>Use Business GST for tax claim</b>
                    <span className={`sb-badge ${gst.enabled ? "active" : ""}`}>
                      {gst.enabled ? "Active" : "Optional"}
                    </span>
                  </div>
                  <p>Claim input credit on your GST tax invoice</p>
                </div>
              </label>

              {gst.enabled && (
                <div className="sb-gst-form-container">
                  <div className="sb-form-grid sb-gst-grid">
                    <div className="sb-field">
                      <label>GSTIN (15-digit)</label>
                      <input
                        type="text"
                        maxLength="15"
                        placeholder="07AAAAA0000A1Z5"
                        value={gst.number || ""}
                        onChange={(e) =>
                          setGst({ ...gst, number: e.target.value.toUpperCase() })
                        }
                      />
                    </div>

                    <div className="sb-field">
                      <label>Registered Company Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Acme Solutions Pvt Ltd"
                        value={gst.company || ""}
                        onChange={(e) => setGst({ ...gst, company: e.target.value })}
                      />
                    </div>

                    <div className="sb-field">
                      <label>GST Registered Email</label>
                      <input
                        type="email"
                        placeholder="billing@company.com"
                        value={gst.email || ""}
                        onChange={(e) => setGst({ ...gst, email: e.target.value })}
                      />
                    </div>

                    <div className="sb-field sb-gst-address">
                      <label>Registered Address</label>
                      <input
                        type="text"
                        placeholder="Full office address with pincode"
                        value={gst.address || ""}
                        onChange={(e) => setGst({ ...gst, address: e.target.value })}
                      />
                    </div>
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
              <small>Medical emergencies, trip delays &amp; baggage loss</small>
            </span>
            <em className="sb-badge">{insurance ? "Added" : "Add"}</em>
          </label>
        </div>

        <div className="sb-checkout-side">
          <PriceSummary
            type="flight"
            search={search}
            booking={effectiveBooking}
            insurance={insurance}
            promo={promo}
          />

          {valError && (
            <div className="sb-error" style={{ marginBottom: "1rem", background: "#fef2f2", borderColor: "#fca5a5", color: "#b91c1c" }} role="alert">
              <i className="bi bi-exclamation-triangle-fill" style={{ marginRight: "0.5rem" }} />
              Please complete all required fields (First name, Last name, Gender, Nationality, Email, and 10-digit Phone). Or click <b>"⚡ Fill Demo Details"</b> above to auto-fill.
            </div>
          )}

          <button
            className="sb-primary sb-pay-continue"
            disabled={fareQuoteLoading}
            onClick={() => {
              if (priceChanged) {
                setPriceChanged(false);
                return;
              }
              if (!isValid()) {
                const newTouched = {
                  "contact-email": true,
                  "contact-phone": true,
                };
                travellers.forEach((_, i) => {
                  newTouched[`traveller-${i}-first`] = true;
                  newTouched[`traveller-${i}-last`] = true;
                  newTouched[`traveller-${i}-gender`] = true;
                  newTouched[`traveller-${i}-nationality`] = true;
                });
                setTouched(newTouched);
                setValError(true);
                window.scrollTo({ top: 200, behavior: "smooth" });
                return;
              }
              setValError(false);
              navigate("/seats");
            }}
          >
            {priceChanged ? "Confirm updated fare & continue" : "Continue to seat selection"}{" "}
            <i className="bi bi-arrow-right" />
          </button>
        </div>
      </main>
    </div>
  );
}
