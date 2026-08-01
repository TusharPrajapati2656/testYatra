import { COUNTRY_CODES } from "../hotelGuestDetails";
import CustomSelect from "./CustomSelect";
import "../styles/guest-form.css";

const TITLE_OPTIONS = [
  { value: "Mr", label: "Mr" },
  { value: "Ms", label: "Ms" },
  { value: "Mrs", label: "Mrs" },
  { value: "Dr", label: "Dr" },
];

export default function GuestDetailsForm({
  guest,
  contact,
  bookingFor,
  setBookingFor,
  onGuestChange,
  onContactChange,
  handleBlur,
  guestError,
  contactError,
  isGuestOk,
  isContactOk,
  gst,
  setGst,
  additionalGuests,
  removeAdditionalGuest,
  openGuestModal,
}) {
  return (
    <section className="hgd-card hgd-guest-form">
      <div className="hgd-card-head">
        <div className="hgd-card-head-icon">
          <i className="bi bi-person-badge-fill" />
        </div>
        <div>
          <h2>Guest Details</h2>
          <p>Name must match government ID used at check-in</p>
        </div>
      </div>

      <div className="hgd-booking-for">
        <span className="hgd-field-label">Who is this booking for?</span>
        <div className="hgd-radio-group">
          {[
            { value: "self", icon: "bi-person-fill", label: "Myself" },
            { value: "other", icon: "bi-people-fill", label: "Someone else" },
          ].map(({ value, icon, label }) => (
            <label
              key={value}
              className={`hgd-radio-card ${bookingFor === value ? "is-active" : ""}`}
            >
              <input
                type="radio"
                name="bookingFor"
                value={value}
                checked={bookingFor === value}
                onChange={() => setBookingFor(value)}
              />
              <i className={`bi ${icon}`} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="hgd-form-grid hgd-guest-grid">
        <div className={`hgd-field ${guestError("title") ? "is-error" : ""}`}>
          <label>Title</label>
          <div className="hgd-input-wrap">
            <CustomSelect
              id="guest-title"
              value={guest?.title || ""}
              options={TITLE_OPTIONS}
              onChange={(val) => onGuestChange("title", val)}
              onBlur={() => handleBlur("guest-title")}
            />
            {isGuestOk("title") && (
              <i className="bi bi-check-circle-fill hgd-valid-icon" />
            )}
          </div>
          {guestError("title") && (
            <span className="hgd-error">{guestError("title")}</span>
          )}
        </div>

        <div className={`hgd-field ${guestError("first") ? "is-error" : ""}`}>
          <label>First Name</label>
          <div className="hgd-input-wrap">
            <input
              id="guest-first"
              type="text"
              value={guest?.first || ""}
              onChange={(e) => onGuestChange("first", e.target.value)}
              onBlur={() => handleBlur("guest-first")}
              placeholder="As on government ID"
              autoComplete="given-name"
            />
            {isGuestOk("first") && (
              <i className="bi bi-check-circle-fill hgd-valid-icon" />
            )}
          </div>
          {guestError("first") && (
            <span className="hgd-error">{guestError("first")}</span>
          )}
        </div>

        <div className={`hgd-field ${guestError("last") ? "is-error" : ""}`}>
          <label>Last Name</label>
          <div className="hgd-input-wrap">
            <input
              id="guest-last"
              type="text"
              value={guest?.last || ""}
              onChange={(e) => onGuestChange("last", e.target.value)}
              onBlur={() => handleBlur("guest-last")}
              placeholder="As on government ID"
              autoComplete="family-name"
            />
            {isGuestOk("last") && (
              <i className="bi bi-check-circle-fill hgd-valid-icon" />
            )}
          </div>
          {guestError("last") && (
            <span className="hgd-error">{guestError("last")}</span>
          )}
        </div>
      </div>

      <div className="hgd-contact-section">
        <h4>Contact for booking updates</h4>
        <div className="hgd-form-grid hgd-contact-grid">
          <div
            className={`hgd-field ${contactError("phone") ? "is-error" : ""}`}
          >
            <label>Mobile Number</label>
            <div className="hgd-phone-row">
              <CustomSelect
                value={contact?.countryCode || "+91"}
                options={COUNTRY_CODES}
                onChange={(val) => onContactChange("countryCode", val)}
                className="hgd-country-code"
              />
              <div className="hgd-input-wrap hgd-input-grow">
                <input
                  id="contact-phone"
                  type="tel"
                  maxLength={10}
                  value={contact?.phone || ""}
                  onChange={(e) => onContactChange("phone", e.target.value)}
                  onKeyDown={(e) => {
                    // Block non-digits entirely
                    if (
                      !/^\d$/.test(e.key) &&
                      !["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab"].includes(e.key)
                    ) {
                      e.preventDefault();
                      return;
                    }
                    // Block 0-5 as the very first digit
                    if (!contact?.phone && /^[0-5]$/.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  onBlur={() => handleBlur("contact-phone")}
                  placeholder="10-digit number"
                  inputMode="numeric"
                  autoComplete="tel-national"
                />
                {isContactOk("phone") && (
                  <i className="bi bi-check-circle-fill hgd-valid-icon" />
                )}
              </div>
            </div>
            {contactError("phone") && (
              <span className="hgd-error">{contactError("phone")}</span>
            )}
          </div>

          <div
            className={`hgd-field ${contactError("email") ? "is-error" : ""}`}
          >
            <label>Email</label>
            <div className="hgd-input-wrap">
              <input
                id="contact-email"
                type="email"
                value={contact?.email || ""}
                onChange={(e) => onContactChange("email", e.target.value)}
                onKeyDown={(e) => { if (e.key === " ") e.preventDefault(); }}
                onPaste={(e) => {
                  e.preventDefault();
                  const pasted = e.clipboardData.getData("text").replace(/\s/g, "");
                  onContactChange("email", (contact?.email || "") + pasted);
                }}
                onBlur={() => handleBlur("contact-email")}
                placeholder="email@example.com"
                autoComplete="email"
              />
              {isContactOk("email") && (
                <i className="bi bi-check-circle-fill hgd-valid-icon" />
              )}
            </div>
            {contactError("email") && (
              <span className="hgd-error">{contactError("email")}</span>
            )}
          </div>
        </div>
      </div>

      <div className="hgd-gst-section">
        <label className="hgd-checkbox-row">
          <input
            type="checkbox"
            checked={gst.enabled}
            onChange={(e) =>
              setGst((prev) => ({ ...prev, enabled: e.target.checked }))
            }
          />
          <span>
            I have a GST number <em>(optional — for business invoice)</em>
          </span>
        </label>

        {gst.enabled && (
          <div className="hgd-form-grid hgd-gst-grid">
            <div className="hgd-field">
              <label>Company Name</label>
              <input
                type="text"
                value={gst.companyName}
                onChange={(e) =>
                  setGst((prev) => ({ ...prev, companyName: e.target.value }))
                }
                placeholder="Registered company name"
              />
            </div>
            <div className="hgd-field">
              <label>GSTIN</label>
              <input
                type="text"
                value={gst.gstin}
                onChange={(e) =>
                  setGst((prev) => ({
                    ...prev,
                    gstin: e.target.value.toUpperCase(),
                  }))
                }
                placeholder="22AAAAA0000A1Z5"
                maxLength={15}
              />
            </div>
            <div className="hgd-field hgd-field-full">
              <label>Company Address</label>
              <input
                type="text"
                value={gst.companyAddress}
                onChange={(e) =>
                  setGst((prev) => ({
                    ...prev,
                    companyAddress: e.target.value,
                  }))
                }
                placeholder="Registered address for invoice"
              />
            </div>
          </div>
        )}
      </div>

      {additionalGuests.length > 0 && (
        <div className="hgd-extra-guests">
          <h4>Additional Guests</h4>
          <ul className="hgd-guest-list">
            {additionalGuests.map((g) => (
              <li key={g.id}>
                <div>
                  <strong>
                    {g.title} {g.first} {g.last}
                  </strong>
                  {(g.email || g.phone) && (
                    <small>
                      {[g.email, g.phone && `${g.countryCode} ${g.phone}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  )}
                </div>
                <button
                  type="button"
                  className="hgd-remove-guest"
                  onClick={() => removeAdditionalGuest(g.id)}
                  aria-label="Remove guest"
                >
                  <i className="bi bi-x-lg" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        className="hgd-add-guest-btn"
        onClick={openGuestModal}
      >
        <i className="bi bi-person-plus-fill" />
        Add another guest
      </button>

      <p className="hgd-privacy-note">
        <i className="bi bi-shield-lock-fill" />
        Your information is encrypted and used only for this reservation.
      </p>
    </section>
  );
}
