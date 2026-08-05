import logoWhite from "../../../assets/images/logo/logo-white.png";
import logoDark from "../../../assets/images/logo/logo-dark.png";
import { COMPANY } from "../constants";

export default function VoucherBrand({ bookingId, cabConfirmationNo }) {
  return (
    <header className="ct-voucher-header">
      <div className="ct-voucher-brand">
        <div className="ct-brand-logo">
          <img
            src={logoDark}
            alt="YatraB2B"
            className="ct-logo-img"
            onError={(e) => {
              e.currentTarget.src = logoWhite;
            }}
          />
        </div>
        <p className="ct-brand-tagline">Official Cab E-Ticket &amp; Booking Voucher</p>
        <p className="ct-support-line">
          <i className="bi bi-headset" aria-hidden="true" /> Support: <strong>{COMPANY.phoneDisplay}</strong> &nbsp;|&nbsp;
          <i className="bi bi-envelope" aria-hidden="true" /> {COMPANY.email}
        </p>
      </div>

      <div className="ct-voucher-meta">
        <div className="ct-meta-item">
          <span className="ct-meta-label">Booking ID</span>
          <strong className="ct-meta-value ct-booking-id">{bookingId}</strong>
        </div>
        {cabConfirmationNo && (
          <div className="ct-meta-item">
            <span className="ct-meta-label">Reference</span>
            <strong className="ct-meta-value">{cabConfirmationNo}</strong>
          </div>
        )}
        <div className="ct-meta-item">
          <span className="ct-meta-label">Status</span>
          <span className="ct-status-badge">CONFIRMED</span>
        </div>
      </div>
    </header>
  );
}
