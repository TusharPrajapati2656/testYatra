import { formatCurrency } from "../helpers";

export default function AmountPaidBar({ totalPaid, paymentMode }) {
  return (
    <section className="ht-amount-bar" aria-label="Amount paid">
      <i className="bi bi-wallet2" aria-hidden="true" />
      <span>Amount paid</span>
      <strong className="ht-amount">{formatCurrency(totalPaid)}</strong>
      <small>
        Inclusive of taxes
        {paymentMode ? ` · ${paymentMode}` : ""}
      </small>
    </section>
  );
}
