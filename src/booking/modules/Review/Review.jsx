import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { money, FLIGHT_STEPS } from "../../shared/bookingData";
import { addMonths } from "../../../utils/flight/dateUtils";
import { COUNTRY_CODES, NATIONALITIES, NATIONALITY_ISO } from "../../../constants/countries";
import api from "../../../services/api";
import { useFareQuote } from "../../../hooks/useFareQuote";
import { useAuth } from "../../../context/AuthContext";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";
import ItineraryCard from "../ItineraryCard/ItineraryCard";
import DobPicker from "../../../components/DobPicker/DobPicker";
import "./Review.css";

// Real TekTravels TKPassenger fields (types/flight.ts on the backend) this
// form collects per pax type — Title options differ by PaxType, and DOB is
// mandatory for Child/Infant (age has to be provable), optional for Adult.
const PAX_TYPE_META = {
  Adult: { label: "Adult", ageHint: "12 yrs+", titles: ["Mr", "Mrs", "Ms"], dobRequired: false },
  Child: { label: "Child", ageHint: "2-11 yrs", titles: ["Master", "Miss"], dobRequired: true },
  Infant: { label: "Infant", ageHint: "below 2 yrs", titles: ["Master", "Miss"], dobRequired: true },
};

// Standard 15-character GSTIN format: 2-digit state code, 10-char PAN,
// 1-digit entity code, "Z" by convention, 1-digit checksum (alphanumeric).
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

// Per-country mobile number rules. India gets the real TRAI rule (exactly
// 10 digits, starts 6-9); every other COUNTRY_CODES entry falls back to a
// loose ITU-T E.164-ish length check (7-12 digits) since this app doesn't
// carry a full per-country numbering-plan table.
const COUNTRY_PHONE_RULES = {
  "+91": { length: 10, regex: /^[6-9]\d{9}$/, label: "10-digit mobile number starting with 6-9" },
};
const DEFAULT_PHONE_RULE = { min: 7, max: 12, regex: /^\d{7,12}$/, label: "phone number" };
const getPhoneRule = (countryCode) => COUNTRY_PHONE_RULES[countryCode] || DEFAULT_PHONE_RULE;
const phoneMaxLength = (countryCode) => {
  const rule = getPhoneRule(countryCode);
  return rule.length || rule.max;
};

// Strips everything but digits, and unwraps a couple of common paste
// mistakes (the country code typed inside the number field, or a legacy
// leading 0 on Indian numbers) before capping to that country's length.
const sanitizePhoneInput = (raw, countryCode) => {
  let digits = raw.replace(/\D/g, "");
  const maxLen = phoneMaxLength(countryCode);

  const bareCode = countryCode.replace("+", "");
  if (digits.startsWith(bareCode) && digits.length > maxLen) {
    digits = digits.slice(bareCode.length);
  }
  if (countryCode === "+91") digits = digits.replace(/^0+/, "");

  return digits.slice(0, maxLen);
};

// Gender is no longer its own field — it's implied by the Title picked
// above (the only two real values TekTravels' Gender: 1|2 accepts), so
// there's nothing left for the passenger to contradict by picking both
// separately.
const deriveGender = (title) => {
  if (title === "Mr" || title === "Master") return "Male";
  if (title === "Mrs" || title === "Ms" || title === "Miss") return "Female";
  return "";
};

// Marks a field label as mandatory — only used on fields that actually
// block "Continue to seat selection" in isValid() below, so it never
// promises a requirement the form doesn't enforce.
const Required = () => (
  <span className="sb-required-asterisk" aria-hidden="true">
    *
  </span>
);

export default function Review({
  search,
  booking,
  setBooking,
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
  const { user } = useAuth();
  const { checkFare, status: fareCheckStatus } = useFareQuote();
  const [touched, setTouched] = useState({});
  const [showFlightDetail, setShowFlightDetail] = useState(false);
  // Set once "Continue to seat selection" finds the airline's live price no
  // longer matches what was quoted at search time — { outbound, return }
  // where each is either null (unchanged) or { oldPrice, newPrice }.
  const [priceChangeModal, setPriceChangeModal] = useState(null);
  // Each pax-type section reveals its forms progressively — only the first
  // of each type is shown until "Add New X" is tapped, same pattern as
  // before, just per section now that a booking can mix Adults/Children/Infants.
  const [expanded, setExpanded] = useState({ Adult: 1, Child: 1, Infant: 1 });

  // Prefill contact email/phone from the logged-in Supabase account — only
  // fills in whichever field is still blank, so it never overwrites
  // something the traveller already typed (e.g. a different contact number
  // for this specific booking).
  useEffect(() => {
    if (!user) return;
    setContact((prev) => {
      const next = { ...prev };
      if (!next.email && user.email) next.email = user.email;
      if (!next.phone && user.phone) {
        // user.phone is E.164 ("+91XXXXXXXXXX") from Supabase phone auth —
        // split back into the countryCode + national-number fields this
        // form uses, then run it through the same sanitizer as manual
        // input so it's capped/cleaned identically either way.
        const match = COUNTRY_CODES.find((c) => user.phone.startsWith(c.code));
        const countryCode = match?.code || next.countryCode || "+91";
        const rest = match ? user.phone.slice(match.code.length) : user.phone;
        next.countryCode = countryCode;
        next.phone = sanitizePhoneInput(rest, countryCode);
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only ever runs off `user`; setContact is a stable setState setter
  }, [user]);

  // Real ISO country codes for the route's airports (same /flights/cities
  // lookup the search bar already uses) — passport fields only matter once
  // a traveller's nationality doesn't match either end of the route.
  const [routeCountries, setRouteCountries] = useState({ from: null, to: null });
  useEffect(() => {
    let cancelled = false;
    const loadCountry = async (code) => {
      if (!code) return null;
      try {
        const { data } = await api.get("/flights/cities", { params: { query: code } });
        return data?.cities?.find((c) => c.city_code === code)?.country_code || null;
      } catch {
        return null;
      }
    };
    (async () => {
      const [from, to] = await Promise.all([loadCountry(search.from), loadCountry(search.to)]);
      if (!cancelled) setRouteCountries({ from, to });
    })();
    return () => {
      cancelled = true;
    };
  }, [search.from, search.to]);

  if (!booking.flight) return <Navigate to="/flights" replace />;

  const updateTraveller = (i, key, value) => {
    setTravellers(
      travellers.map((t, idx) => (idx === i ? { ...t, [key]: value } : t)),
    );
  };

  // Title + the gender it implies need to land in the same state update —
  // two separate updateTraveller() calls back to back would both read the
  // same stale `travellers` snapshot and the second call would silently
  // discard the first's change.
  const updateTravellerFields = (i, patch) => {
    setTravellers(
      travellers.map((t, idx) => (idx === i ? { ...t, ...patch } : t)),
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
    if (key === "phone") return !getPhoneRule(contact.countryCode || "+91").regex.test(value);
    return false;
  };

  // Children/Infants don't pick their own nationality — they travel on the
  // lead adult's, same as most airlines assume for a family booking.
  const leadAdultNationality = travellers.find((t) => t.paxType === "Adult")?.nationality || "";

  // Passport fields only matter once this traveller's nationality doesn't
  // match either end of the route — a domestic passenger has nothing to put
  // there. Waits for both route countries to load rather than assuming
  // "international" while the lookup is still in flight.
  const isInternationalTraveller = (t) => {
    const routeCountriesLoaded = !!(routeCountries.from && routeCountries.to);
    const nationality = t.paxType === "Adult" ? t.nationality : leadAdultNationality;
    const nationalityIso = nationality ? NATIONALITY_ISO[nationality] : null;
    return (
      routeCountriesLoaded &&
      !!nationalityIso &&
      nationalityIso !== routeCountries.from &&
      nationalityIso !== routeCountries.to
    );
  };

  const isValid = () => {
    const travellersValid = travellers.every((t) => {
      if (!(t.title && t.first?.trim() && t.last?.trim())) return false;
      if (PAX_TYPE_META[t.paxType]?.dobRequired && !t.dateOfBirth) return false;
      if (isInternationalTraveller(t) && !(t.passportNo?.trim() && t.passportExpiry)) {
        return false;
      }
      return true;
    });
    const contactValid =
      /\S+@\S+\.\S+/.test(contact.email) &&
      getPhoneRule(contact.countryCode || "+91").regex.test(contact.phone || "");
    // GST stays optional overall — a blank GSTIN with GST enabled doesn't
    // block checkout, but a non-empty one has to actually be a valid GSTIN.
    const gstValid = !gst.enabled || !gst.number || GSTIN_REGEX.test(gst.number);
    return travellersValid && contactValid && gstValid;
  };

  // Confirms the live price with the airline before leaving Review — if it
  // held, go straight to seat selection; if it moved, surface both before
  // committing. A failed/unavailable check still fails open (it's a courtesy
  // check, not a hard gate) but the traveller sees that it didn't run,
  // rather than silently proceeding as if the price were confirmed unchanged.
  const handleContinueClick = async () => {
    if (!isValid()) return;

    const outboundQuote = await checkFare(booking.flight.id, booking.flight.traceId);
    const returnQuote = booking.returnFlight
      ? await checkFare(booking.returnFlight.id, booking.returnFlight.traceId)
      : null;

    const checkFailed = !outboundQuote || (booking.returnFlight && !returnQuote);
    if (checkFailed) {
      setPriceChangeModal({ outbound: null, return: null, checkFailed: true });
      return;
    }

    const outboundChanged = outboundQuote?.isPriceChanged
      ? { oldPrice: booking.flight.price, newPrice: outboundQuote.price }
      : null;
    const returnChanged = returnQuote?.isPriceChanged
      ? { oldPrice: booking.returnFlight.price, newPrice: returnQuote.price }
      : null;

    if (!outboundChanged && !returnChanged) {
      navigate("/seats");
      return;
    }

    setPriceChangeModal({ outbound: outboundChanged, return: returnChanged });
  };

  const acceptPriceChange = () => {
    setBooking((prev) => ({
      ...prev,
      flight: priceChangeModal.outbound
        ? { ...prev.flight, price: priceChangeModal.outbound.newPrice }
        : prev.flight,
      returnFlight: priceChangeModal.return
        ? { ...prev.returnFlight, price: priceChangeModal.return.newPrice }
        : prev.returnFlight,
    }));
    setPriceChangeModal(null);
    navigate("/seats");
  };

  const cancelPriceChange = () => setPriceChangeModal(null);

  // Grouped by pax type, each entry keeping its absolute index into
  // `travellers` — updateTraveller/isFieldInvalid/handleBlur and the
  // lead-pax (contact fields) check all key off that real array index.
  const groups = travellers.reduce((acc, t, idx) => {
    (acc[t.paxType] || (acc[t.paxType] = [])).push({ ...t, idx });
    return acc;
  }, {});

  const renderTravellerCard = (t, groupPosition) => {
    const meta = PAX_TYPE_META[t.paxType] || PAX_TYPE_META.Adult;
    const i = t.idx;
    const isInternational = isInternationalTraveller(t);
    const isComplete =
      !!(t.title && t.first?.trim() && t.last?.trim()) &&
      (!meta.dobRequired || !!t.dateOfBirth) &&
      (!isInternational || !!(t.passportNo?.trim() && t.passportExpiry));

    // Passport expiry must be at least 6 months past the departure date —
    // the standard international rule most countries enforce, not just
    // "after the travel date".
    const minPassportExpiry = addMonths(search.departure, 6);

    return (
      <div className="sb-traveller sb-traveller-card" key={i}>
        <label className="sb-traveller-checkbox">
          <input type="checkbox" checked={isComplete} readOnly />
          <b>{meta.label} {groupPosition + 1}</b>
        </label>

        <div className="sb-form-grid sb-passenger-grid">
          {/* Title — options differ by pax type (Mr/Mrs/Ms vs Master/Miss),
              matching TekTravels' Title enum for that PaxType. */}
          <div
            className={`sb-field ${isFieldInvalid(i, "title", t.title) ? "sb-error" : ""}`}
          >
            <label>Title <Required /></label>
            <div className="sb-segmented">
              {meta.titles.map((title) => (
                <button
                  type="button"
                  key={title}
                  className={t.title === title ? "active" : ""}
                  onClick={() => {
                    updateTravellerFields(i, { title, gender: deriveGender(title) });
                    handleBlur(`traveller-${i}-title`);
                  }}
                >
                  {title}
                </button>
              ))}
            </div>
            {isFieldInvalid(i, "title", t.title) && (
              <span className="error-text">Please select a title</span>
            )}
          </div>

          {/* First Name */}
          <div
            className={`sb-field ${isFieldInvalid(i, "first", t.first) ? "sb-error" : ""}`}
          >
            <label>First Name <Required /></label>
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
            <label>Last Name <Required /></label>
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

          {/* Nationality — Adults only. Children/Infants travel on the lead
              adult's nationality instead of picking their own (see
              leadAdultNationality above), and it decides whether this is an
              international traveller in the first place; passport fields
              further down only appear once it doesn't match either end of
              the route. */}
          {t.paxType === "Adult" && (
            <div className="sb-field">
              <label>Nationality</label>
              <select
                value={t.nationality || ""}
                onChange={(e) => updateTraveller(i, "nationality", e.target.value)}
              >
                <option value="">Select Nationality</option>
                {NATIONALITIES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Date of Birth — required for Child/Infant (airlines need it to
              verify the fare's age bracket), optional for Adult. DobPicker
              caps the pickable range to that pax type's real airline age
              bracket, measured against the actual departure date. */}
          <div
            className={`sb-field ${meta.dobRequired && isFieldInvalid(i, "dateOfBirth", t.dateOfBirth) ? "sb-error" : ""}`}
          >
            <label>
              Date of Birth{" "}
              {meta.dobRequired ? (
                <Required />
              ) : (
                <span className="sb-gst-optional">(Optional)</span>
              )}
            </label>
            <DobPicker
              value={t.dateOfBirth || ""}
              onChange={(value) => {
                updateTraveller(i, "dateOfBirth", value);
                handleBlur(`traveller-${i}-dateOfBirth`);
              }}
              paxType={t.paxType?.toLowerCase()}
              travelDate={search.departure}
              required={meta.dobRequired}
              className="sb-dob-trigger"
            />
            {meta.dobRequired && isFieldInvalid(i, "dateOfBirth", t.dateOfBirth) && (
              <span className="error-text">Date of birth is required</span>
            )}
          </div>
        </div>

        {/* Passport fields — only shown once Nationality (above, in the main
            grid) doesn't match either end of the route. Real TKPassenger
            fields (PassportNo/PassportExpiry). */}
        {isInternational && (
          <>
            <h4 className="sb-passport-heading mt-5">Travel documents</h4>
            <div className="sb-form-grid sb-passenger-grid">
              <div className="sb-field">
                <label>Passport Number <Required /></label>
                <input
                  value={t.passportNo || ""}
                  onChange={(e) =>
                    updateTraveller(
                      i,
                      "passportNo",
                      // Letters/digits only, capped to 9 chars — the ICAO 9303
                      // machine-readable-zone limit, real regardless of country.
                      e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 9),
                    )
                  }
                  placeholder="Passport Number"
                  maxLength={9}
                />
              </div>
              <div className="sb-field">
                <label>Passport Expiry <Required /></label>
                <DobPicker
                  value={t.passportExpiry || ""}
                  onChange={(value) => updateTraveller(i, "passportExpiry", value)}
                  minSelectableDate={minPassportExpiry}
                  hintText="Must be valid at least 6 months after the travel date"
                  placeholder="Passport Expiry"
                  className="sb-dob-trigger"
                />
              </div>
            </div>
          </>
        )}
        {isInternational && (
          <div className="sb-traveller-id-notice mt-3">
            International travel — this route doesn't match {t.first || "this traveller"}
            's nationality, so passport details are required.
          </div>
        )}

        {/* Contact details are per-booking, not per-passenger — the
            airline's Book API only takes one contact (lead pax), so
            this only appears on the very first traveller overall. */}
        {i === 0 && (
          <div className="sb-form-grid sb-contact-grid sb-traveller-contact">
            <div
              className={`sb-field sb-contact-inline ${isContactInvalid("phone", contact.phone) ? "sb-error" : ""}`}
            >
              <label>Mobile Number <Required /></label>
              <div className="sb-contact-row">
                <select
                  value={contact.countryCode || "+91"}
                  onChange={(e) => {
                    const countryCode = e.target.value;
                    // Re-run against the new country's rule too — a number
                    // valid for the old country code may not fit this one
                    // (different length), and re-touching it surfaces that
                    // immediately instead of waiting for another blur.
                    setContact({
                      ...contact,
                      countryCode,
                      phone: sanitizePhoneInput(contact.phone || "", countryCode),
                    });
                    handleBlur("contact-phone");
                  }}
                  className="sb-country-code"
                  autoComplete="tel-country-code"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={`${c.code}-${c.iso}`} value={c.code}>
                      {c.code} {c.iso}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={phoneMaxLength(contact.countryCode || "+91")}
                  value={contact.phone || ""}
                  onChange={(e) => {
                    setContact({
                      ...contact,
                      phone: sanitizePhoneInput(e.target.value, contact.countryCode || "+91"),
                    });
                    // Live warning — don't wait for blur to flag a bad number.
                    handleBlur("contact-phone");
                  }}
                  onBlur={() => handleBlur("contact-phone")}
                  placeholder="Mobile No"
                  className="sb-phone-input"
                />
              </div>
              {isContactInvalid("phone", contact.phone) && (
                <span className="error-text">
                  Enter a valid {getPhoneRule(contact.countryCode || "+91").label}
                </span>
              )}
            </div>

            <div
              className={`sb-field sb-email-inline ${isContactInvalid("email", contact.email) ? "sb-error" : ""}`}
            >
              <label>Email <Required /></label>
              <input
                type="email"
                value={contact.email || ""}
                onChange={(e) => {
                  setContact({ ...contact, email: e.target.value });
                  // Live warning — don't wait for blur to flag a bad address.
                  handleBlur("contact-email");
                }}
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
    );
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

          {priceChangeModal && (
            <div className="sb-modal-backdrop" onMouseDown={cancelPriceChange}>
              <div
                className="sb-flight-detail-modal sb-addons-prompt-modal"
                onMouseDown={(e) => e.stopPropagation()}
              >
                <div className="sb-modal-head">
                  <h2>{priceChangeModal.checkFailed ? "Couldn't confirm the live fare" : "Fare has changed"}</h2>
                  <button onClick={cancelPriceChange} aria-label="Close">
                    <i className="bi bi-x-lg" />
                  </button>
                </div>
                <div className="sb-addons-prompt-body">
                  {priceChangeModal.checkFailed ? (
                    <p>
                      We couldn't reach the airline to confirm the latest price
                      right now. You can continue with the price shown, or go
                      back and try again.
                    </p>
                  ) : (
                    <>
                      <p>
                        The airline updated the price since you searched. Review the
                        new fare before continuing.
                      </p>
                      {priceChangeModal.outbound && (
                        <div className="sb-price-change-row">
                          <span>Departure flight</span>
                          <b>
                            {money(priceChangeModal.outbound.oldPrice)}
                            {" → "}
                            {money(priceChangeModal.outbound.newPrice)}
                          </b>
                        </div>
                      )}
                      {priceChangeModal.return && (
                        <div className="sb-price-change-row">
                          <span>Return flight</span>
                          <b>
                            {money(priceChangeModal.return.oldPrice)}
                            {" → "}
                            {money(priceChangeModal.return.newPrice)}
                          </b>
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className="sb-addons-prompt-actions">
                  <button type="button" className="skip-btn" onClick={cancelPriceChange}>
                    Go back
                  </button>
                  <button type="button" className="sb-primary" onClick={acceptPriceChange}>
                    {priceChangeModal.checkFailed ? "Continue anyway" : "Accept new fare & continue"}{" "}
                    <i className="bi bi-arrow-right" />
                  </button>
                </div>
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

            {["Adult", "Child", "Infant"].map((paxType) => {
              const list = groups[paxType];
              if (!list?.length) return null;
              const meta = PAX_TYPE_META[paxType];
              const revealCount = Math.min(expanded[paxType] || 1, list.length);

              return (
                <div key={paxType} className="sb-traveller-type-group">
                  <div className="sb-traveller-summary-head">
                    <span className="sb-icon justify-content-center">
                      <i className="bi bi-person-fill" />
                    </span>
                    <div>
                      <h3>{meta.label} ({meta.ageHint})</h3>
                    </div>
                    <em className="sb-traveller-count">
                      {revealCount}/{list.length} added
                    </em>
                  </div>
                  <div className="sb-traveller-id-notice">
                    <b>Important:</b> Enter name as mentioned on your passport or
                    Government approved IDs.
                  </div>

                  {list.slice(0, revealCount).map((t, pos) => renderTravellerCard(t, pos))}

                  {revealCount < list.length && (
                    <button
                      type="button"
                      className="sb-add-traveller-btn"
                      onClick={() =>
                        setExpanded((prev) => ({
                          ...prev,
                          [paxType]: Math.min((prev[paxType] || 1) + 1, list.length),
                        }))
                      }
                    >
                      <i className="bi bi-plus-circle" /> Add New {meta.label}
                    </button>
                  )}
                </div>
              );
            })}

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
                  <div
                    className={`sb-field ${
                      touched["gst-number"] && gst.number && !GSTIN_REGEX.test(gst.number)
                        ? "sb-error"
                        : ""
                    }`}
                  >
                    <label
                      className="text-white">GST Registration Number</label>
                    <input
                      type="text"
                      placeholder="22AAAAA0000A1Z5"
                      value={gst.number || ""}
                      onChange={(e) => {
                        setGst({
                          ...gst,
                          // Uppercase, alphanumeric only, capped at the real
                          // 15-character GSTIN length — no spaces/symbols.
                          number: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15),
                        });
                        // Live warning — don't wait for blur to flag a bad GSTIN.
                        handleBlur("gst-number");
                      }}
                      onBlur={() => handleBlur("gst-number")}
                      maxLength={15}
                    />
                    {touched["gst-number"] && gst.number && !GSTIN_REGEX.test(gst.number) && (
                      <span className="error-text">
                        Enter a valid 15-character GSTIN
                      </span>
                    )}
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
            disabled={!isValid() || fareCheckStatus === "checking"}
            onClick={handleContinueClick}
          >
            {fareCheckStatus === "checking" ? (
              "Confirming latest fare…"
            ) : (
              <>Continue to seat selection <i className="bi bi-arrow-right" /></>
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
