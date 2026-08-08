import { COMPANY } from "../constants";

export default function VoucherFooter({ paymentDate }) {
  return (
    <footer className="ht-footer">
      <div className="ht-footer__help">
        <span className="ht-ico ht-ico--sm">
          <i className="bi bi-headset" aria-hidden="true" />
        </span>
        <p>
          Need help? <strong>{COMPANY.email}</strong>
          {" · "}
          <strong>{COMPANY.phoneDisplay}</strong>
          <span className="ht-footer__badge">24×7</span>
        </p>
      </div>
      <small>
        <i className="bi bi-c-circle" aria-hidden="true" /> 2026 {COMPANY.name}
        {" · "}
        <i className="bi bi-clock-history" aria-hidden="true" /> Generated {paymentDate}
      </small>
    </footer>
  );
}
