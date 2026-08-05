import { money } from "../../../booking/shared/bookingData";

export default function AmountPaidBar({ totalPaid, paymentMode = "Online (UPI)" }) {
  return (
    <section className="ct-amount-bar" aria-label="Amount paid">
      <div className="ct-amount-left">
        <i className="bi bi-wallet2" aria-hidden="true" />
        <div>
          <span>Total Amount Paid ({paymentMode})</span>
          <small>Inclusive of GST, Driver Allowance &amp; Toll</small>
        </div>
      </div>
      <div className="ct-amount-right">
        <strong className="ct-amount">{money(totalPaid)}</strong>
        <span className="ct-paid-badge"><i className="bi bi-check-circle-fill" /> PAID IN FULL</span>
      </div>
    </section>
  );
}
