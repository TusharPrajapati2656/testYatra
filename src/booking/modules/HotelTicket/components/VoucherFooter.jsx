import { COMPANY } from "../constants";

export default function VoucherFooter({ paymentDate }) {
  return (
    <footer className="ht-footer">
      <p>
        Need help? <strong>{COMPANY.email}</strong> ·{" "}
        <strong>{COMPANY.phoneDisplay}</strong> (24×7)
      </p>
      <small>
        © 2026 {COMPANY.name} · Generated {paymentDate}
      </small>
    </footer>
  );
}