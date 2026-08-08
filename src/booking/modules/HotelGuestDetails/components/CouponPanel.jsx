import { useState } from "react";
import { DEMO_COUPONS } from "../hotelGuestDetails";
import "../styles/sidebar.css";

export default function CouponPanel({
  couponInput,
  couponError,
  appliedCoupon,
  onInputChange,
  onApplyManual,
  onApplyCoupon,
  onRemove,
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="hgd-coupon-card">
      <div
        className="hgd-coupon-card-header"
        onClick={() => setIsOpen((prev) => !prev)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
      >
        <h4>
          <i className="bi bi-ticket-perforated-fill" /> Have a coupon?
        </h4>
        <button
          type="button"
          className="hgd-coupon-toggle-btn"
          aria-label={isOpen ? "Hide coupons" : "Show coupons"}
        >
          <i className={`bi ${isOpen ? "bi-chevron-up" : "bi-chevron-down"}`} />
        </button>
      </div>

      {isOpen && (
        <div className="hgd-coupon-card-body">

      <div className="hgd-coupon-input-row">
        <input
          type="text"
          value={couponInput}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="Enter promo code"
          maxLength={20}
        />
        {appliedCoupon ? (
          <button
            type="button"
            className="hgd-btn-applied-clear"
            onClick={onRemove}
          >
            Clear
          </button>
        ) : (
          <button type="button" onClick={onApplyManual}>
            Apply
          </button>
        )}
      </div>

      {couponError && <p className="hgd-coupon-error">{couponError}</p>}

      <div className="hgd-coupon-list">
        {DEMO_COUPONS.map((coupon) => {
          const isApplied = appliedCoupon?.code === coupon.code;
          return (
            <div
              key={coupon.code}
              className={`hgd-coupon-item ${isApplied ? "is-applied" : ""}`}
            >
              <div className="hgd-coupon-item-header">
                <div className="hgd-coupon-code-wrap">
                  {coupon.iconType === "bank" ? (
                    <span className="hgd-coupon-icon hgd-icon-hsbc">
                      <i className="bi bi-bank" />
                    </span>
                  ) : (
                    <span className="hgd-coupon-icon hgd-icon-star">
                      <i className="bi bi-patch-check-fill" />
                    </span>
                  )}
                  <strong className="hgd-coupon-code">{coupon.code}</strong>
                </div>
                <span className="hgd-coupon-amount">{coupon.amountText}</span>
              </div>

              <div className="hgd-coupon-item-footer">
                <p className="hgd-coupon-desc">{coupon.description}</p>
                {isApplied ? (
                  <button
                    type="button"
                    className="hgd-coupon-action-btn hgd-btn-remove"
                    onClick={onRemove}
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    className="hgd-coupon-action-btn hgd-btn-apply"
                    onClick={() => onApplyCoupon(coupon)}
                  >
                    Apply
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  )}
    </div>
  );
}