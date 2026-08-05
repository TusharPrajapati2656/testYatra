import { money } from "../../../shared/bookingData";
import "../styles/sidebar.css";

export default function PriceSummary({
  expanded,
  onToggle,
  roomsCount,
  nights,
  roomTotal,
  taxes,
  insuranceSelected,
  insuranceFee,
  appliedCoupon,
  grandTotal,
  continueToPayment,
  formValid,
}) {
  return (
    <div className="hgd-price-card">
      <button
        type="button"
        className="hgd-price-toggle"
        onClick={onToggle}
        aria-expanded={expanded}
      >
        <span>
          <i className="bi bi-receipt" /> Price Summary
        </span>
        <i className={`bi bi-chevron-${expanded ? "up" : "down"}`} />
      </button>

      {expanded ? (
        <div className="hgd-price-body">
          <div className="hgd-price-row">
            <span>
              Room ({roomsCount} × {nights} night{nights > 1 ? "s" : ""})
            </span>
            <b>{money(roomTotal)}</b>
          </div>
          <div className="hgd-price-row">
            <span>Taxes &amp; fees (12%)</span>
            <b>{money(taxes)}</b>
          </div>
          {insuranceSelected && (
            <div className="hgd-price-row">
              <span>Trip Protection</span>
              <b>{money(insuranceFee)}</b>
            </div>
          )}
          {appliedCoupon && (
            <div className="hgd-price-row hgd-discount-row">
              <span>Coupon ({appliedCoupon.code})</span>
              <b>−{money(appliedCoupon.discount)}</b>
            </div>
          )}
          <div className="hgd-price-divider" />
          <div className="hgd-price-row hgd-total-row">
            <span>Total Amount</span>
            <strong>{money(grandTotal)}</strong>
          </div>
          <p className="hgd-price-note">Inclusive of all taxes</p>

          {continueToPayment && (
            <div className="hgd-cta-row">
              <button
                type="button"
                className="hgd-pay-btn"
                onClick={continueToPayment}
              >
                <span>Proceed to Pay {money(grandTotal)}</span>
                <i className="bi bi-arrow-right-short" />
              </button>
              <p className="hgd-secure-hint">
                <i className="bi bi-lock-fill" /> You won&apos;t be charged until
                you confirm on the next step
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="hgd-price-collapsed">
          <span>Total</span>
          <strong>{money(grandTotal)}</strong>
        </div>
      )}
    </div>
  );
}