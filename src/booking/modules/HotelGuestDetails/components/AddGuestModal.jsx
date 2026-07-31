import { COUNTRY_CODES } from "../HotelGuestDetails";
import "../styles/guest-form.css";

export default function AddGuestModal({
  open,
  modalGuest,
  onClose,
  onChange,
  onBlur,
  fieldError,
  isFieldValid,
  onSave,
}) {
  if (!open) return null;

  return (
    <div className="hgd-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="hgd-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-guest-title"
      >
        <header className="hgd-modal-header">
          <h3 id="add-guest-title">Add Guest</h3>
          <button
            type="button"
            className="hgd-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <i className="bi bi-x-lg" />
          </button>
        </header>

        <div className="hgd-modal-body">
          <div className="hgd-form-grid hgd-guest-grid">
            <div
              className={`hgd-field ${fieldError("title") ? "is-error" : ""}`}
            >
              <label htmlFor="modal-title">
                Title <span className="hgd-req-star">*</span>
              </label>
              <div className="hgd-input-wrap">
                <select
                  id="modal-title"
                  value={modalGuest.title}
                  onChange={(e) => onChange("title", e.target.value)}
                  onBlur={() => onBlur("title")}
                  aria-invalid={Boolean(fieldError("title"))}
                >
                  <option value="">Select</option>
                  <option value="Mr">Mr</option>
                  <option value="Ms">Ms</option>
                  <option value="Mrs">Mrs</option>
                  <option value="Dr">Dr</option>
                </select>
                {isFieldValid("title") && (
                  <i className="bi bi-check-circle-fill hgd-valid-icon" />
                )}
              </div>
              {fieldError("title") && (
                <span className="hgd-error">{fieldError("title")}</span>
              )}
            </div>

            <div
              className={`hgd-field ${fieldError("first") ? "is-error" : ""}`}
            >
              <label htmlFor="modal-first-name">
                First Name <span className="hgd-req-star">*</span>
              </label>
              <div className="hgd-input-wrap">
                <input
                  id="modal-first"
                  type="text"
                  value={modalGuest.first}
                  onChange={(e) => onChange("first", e.target.value)}
                  onBlur={() => onBlur("first")}
                  placeholder="As on government ID"
                  autoComplete="given-name"
                  aria-invalid={Boolean(fieldError("first"))}
                />
                {isFieldValid("first") && (
                  <i className="bi bi-check-circle-fill hgd-valid-icon" />
                )}
              </div>
              {fieldError("first") && (
                <span className="hgd-error">{fieldError("first")}</span>
              )}
            </div>

            <div
              className={`hgd-field ${fieldError("last") ? "is-error" : ""}`}
            >
              <label htmlFor="modal-last-name">
                Last Name <span className="hgd-req-star">*</span>
              </label>
              <div className="hgd-input-wrap">
                <input
                  id="modal-last"
                  type="text"
                  value={modalGuest.last}
                  onChange={(e) => onChange("last", e.target.value)}
                  onBlur={() => onBlur("last")}
                  placeholder="As on government ID"
                  autoComplete="family-name"
                  aria-invalid={Boolean(fieldError("last"))}
                />
                {isFieldValid("last") && (
                  <i className="bi bi-check-circle-fill hgd-valid-icon" />
                )}
              </div>
              {fieldError("last") && (
                <span className="hgd-error">{fieldError("last")}</span>
              )}
            </div>
          </div>

          <div className="hgd-form-grid hgd-contact-grid">
            <div
              className={`hgd-field ${fieldError("phone") ? "is-error" : ""}`}
            >
              <label htmlFor="modal-phone">Mobile (optional)</label>
              <div className="hgd-phone-row">
                <select
                  value={modalGuest.countryCode}
                  onChange={(e) => onChange("countryCode", e.target.value)}
                  className="hgd-country-code"
                  aria-label="Country code"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <div className="hgd-input-wrap hgd-input-grow">
                  <input
                    id="modal-phone"
                    type="tel"
                    maxLength={10}
                    value={modalGuest.phone}
                    onChange={(e) => onChange("phone", e.target.value)}
                    onBlur={() => onBlur("phone")}
                    placeholder="10-digit number"
                    inputMode="numeric"
                    aria-invalid={Boolean(fieldError("phone"))}
                  />
                  {isFieldValid("phone") && modalGuest.phone && (
                    <i className="bi bi-check-circle-fill hgd-valid-icon" />
                  )}
                </div>
              </div>
              {fieldError("phone") && (
                <span className="hgd-error">{fieldError("phone")}</span>
              )}
            </div>
            <div
              className={`hgd-field ${fieldError("email") ? "is-error" : ""}`}
            >
              <label htmlFor="modal-email">Email (optional)</label>
              <div className="hgd-input-wrap">
                <input
                  id="modal-email"
                  type="email"
                  value={modalGuest.email}
                  onChange={(e) => onChange("email", e.target.value)}
                  onBlur={() => onBlur("email")}
                  placeholder="email@example.com"
                  autoComplete="email"
                  aria-invalid={Boolean(fieldError("email"))}
                />
                {isFieldValid("email") && modalGuest.email && (
                  <i className="bi bi-check-circle-fill hgd-valid-icon" />
                )}
              </div>
              {fieldError("email") && (
                <span className="hgd-error">{fieldError("email")}</span>
              )}
            </div>
          </div>
        </div>

        <footer className="hgd-modal-footer">
          <button type="button" className="hgd-btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="hgd-btn-primary" onClick={onSave}>
            Add Guest
          </button>
        </footer>
      </div>
    </div>
  );
}
