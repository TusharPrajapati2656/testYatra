import { money } from "../../../shared/bookingData";

export default function AmountPaidBar({ totalPaid }) {
  return (
    <section className="ht-amount-bar" aria-label="Amount paid">
      <i className="bi bi-wallet2" aria-hidden="true" />
      <span>Amount paid</span>
      <strong className="ht-amount">{money(totalPaid)}</strong>
      <small>Inclusive of taxes</small>
    </section>
  );
}
