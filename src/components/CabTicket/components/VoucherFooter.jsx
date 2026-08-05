import { COMPANY } from "../constants";

export default function VoucherFooter({ paymentDate, bookingId }) {
  return (
    <footer className="ct-footer">
      <div className="ct-footer-info">
        <p className="ct-footer-thanks">
          🙏 Thank you for riding with <strong>YatraB2B</strong>!
        </p>
        <p className="ct-footer-note">
          This is a system-generated cab booking voucher and is valid without signature.<br />
          For support, call <strong>{COMPANY.phoneDisplay}</strong> or email <strong>{COMPANY.email}</strong>
        </p>
      </div>
      <small className="ct-footer-legal">
        © {new Date().getFullYear()} {COMPANY.name} · Voucher Generated {paymentDate} · Booking ID: {bookingId}
      </small>
    </footer>
  );
}