import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MdLocationOn,
  MdDirectionsCar,
  MdPerson,
  MdTag,
  MdReceipt,
  MdLockOutline,
  MdSecurity,
  MdCurrencyRupee,
  MdAccessTime,
  MdSupportAgent,
  MdAcUnit,
} from "react-icons/md";
import Header from "../../../../components/common/Header/Header";
import Sedan from "../../../../assets/images/logo/sedan.png";
import {
  CAB_STEPS,
  defaultCabSearch,
  getCabFareBreakup,
  money,
} from "../../shared/cabData";
import "./CabReview.css";

export default function CabReview({
  cabSearch,
  cabBooking,
  rider,
  promo,
  setPromo,
}) {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const cab = cabBooking?.cab;
  const search = cabSearch || defaultCabSearch;
  const fare = cabBooking?.fare || getCabFareBreakup(cab);

  const totalSavings = promo ? 100 : 0;

  return (
    <>
      <Header />
      <main className="sb-container">
        <section className="sb-rider-hero-banner" aria-label="Booking Header">
          <div className="sb-rider-hero-overlay">
            <div className="sb-rider-hero-content">
              <span className="sb-rider-hero-badge">
                <MdDirectionsCar className="sb-rider-hero-badge-icon" />
                <span>Cab booking</span>
              </span>

              <h1 className="sb-rider-hero-title">Cab Booking Details</h1>
              <p className="sb-rider-hero-subtitle">
                Check the route, rider details and fare before payment.
              </p>

              {/* Glassmorphism Feature Cards */}
              <div className="sb-rider-feature-cards">
                <div className="sb-rider-glass-card">
                  <div className="sb-rider-glass-icon-wrapper">
                    <MdSecurity className="sb-rider-glass-icon" />
                  </div>
                  <div className="sb-rider-glass-text">
                    <h6>Safe & Secure</h6>
                    <p>Verified drivers</p>
                  </div>
                </div>

                <div className="sb-rider-glass-card">
                  <div className="sb-rider-glass-icon-wrapper">
                    <MdCurrencyRupee className="sb-rider-glass-icon" />
                  </div>
                  <div className="sb-rider-glass-text">
                    <h6>Best Price Guarantee</h6>
                    <p>No hidden charges</p>
                  </div>
                </div>

                <div className="sb-rider-glass-card">
                  <div className="sb-rider-glass-icon-wrapper">
                    <MdAccessTime className="sb-rider-glass-icon" />
                  </div>
                  <div className="sb-rider-glass-text">
                    <h6>On-time Pickup</h6>
                    <p>Reliable, always</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="sb-flow-layout">
          <div className="sb-review-main-stack">
            {/* Trip Summary Card */}
            <section
              className="sb-card sb-review-card"
              aria-label="Trip Summary"
            >
              <div className="sb-card-header-group">
                <div className="review-card-header">
                  <div className="sb-title-icon-container">
                    <MdLocationOn className="sb-title-icon" />
                  </div>
                  <div className="sb-card-header-meta">
                    <h2 className="sb-card-title">Trip summary</h2>
                  </div>
                </div>
                <button
                  type="button"
                  className="sb-review-btn-outline-action"
                  onClick={() => navigate(-1)}
                >
                  Edit trip
                </button>
              </div>

              <div className="sb-review-route-display-row">
                <div className="sb-review-route-node-point">
                  <span className="sb-review-dot-indicator sb-review-dot-start"></span>
                  <span className="sb-review-route-location-text">
                    {search.pickup}
                  </span>
                </div>
                <div className="sb-review-route-connector-line"></div>
                <div className="sb-review-route-node-point">
                  <span className="sb-review-dot-indicator sb-review-dot-end"></span>
                  <span className="sb-review-route-location-text">
                    {search.drop}
                  </span>
                </div>
              </div>

              <div className="sb-review-route-meta-info">
                <span>{search.tripType.replace("-", " ")}</span>
                <span className="sb-meta-bullet">•</span>
                <span>
                  {search.pickupDate} at {search.pickupTime}
                </span>
              </div>
            </section>

            {/* Cab Summary Card */}
            <section
              className="sb-card sb-review-card"
              aria-label="Cab Summary"
            >
              <div className="sb-card-header-group">
                <div className="review-card-header">
                  <div className="sb-title-icon-container">
                    <MdDirectionsCar className="sb-title-icon" />
                  </div>
                  <div className="sb-card-header-meta">
                    <h2 className="sb-card-title">Cab summary</h2>
                  </div>
                </div>
                <button
                  type="button"
                  className="sb-review-btn-outline-action"
                  onClick={() => navigate(-1)}
                >
                  Change cab
                </button>
              </div>

              <div className="sb-review-cab-row-content">
                <div className="sb-review-cab-img-wrapper">
                  {/* <MdDirectionsCar className="sb-review-placeholder-car-svg" /> */}
                  <img src={Sedan} alt="" />
                </div>
                <div className="sb-review-cab-details">
                  <h3 className="sb-review-cab-name">
                    {cab?.type || "Sedan"}{" "}
                    <span className="sb-review-cab-model-divider">-</span>{" "}
                    <span className="sb-review-cab-model-name">
                      {cab?.model || "Dzire or similar"}
                    </span>
                  </h3>
                  <div className="sb-review-cab-specs-inline">
                    <span>
                      <MdPerson className="sb-review-spec-icon" />{" "}
                      {cab?.seats || 4} Seats
                    </span>
                    <span className="sb-meta-bullet">•</span>
                    <span>
                      <MdAcUnit className="sb-review-spec-icon" />{" "}
                      {cab?.ac !== false ? "AC" : "Non-AC"}
                    </span>
                    <span className="sb-meta-bullet">•</span>
                    <span>
                      <MdAccessTime className="sb-review-spec-icon" /> ETA{" "}
                      {cab?.eta || "9 min"}
                    </span>
                  </div>
                </div>
                <div className="sb-review-cab-fare-block">
                  <span className="sb-review-cab-fare-amount">
                    {money(cab?.fare || 1199)}
                  </span>
                </div>
              </div>
            </section>

            {/* Rider Details Card */}
            <section
              className="sb-card sb-review-card"
              aria-label="Rider Details"
            >
              <div className="sb-card-header-group">
                <div className="review-card-header">
                  <div className="sb-title-icon-container">
                    <MdPerson className="sb-title-icon" />
                  </div>
                  <div className="sb-card-header-meta">
                    <h2 className="sb-card-title">Rider details</h2>
                  </div>
                </div>
                <button
                  type="button"
                  className="sb-review-btn-outline-action"
                  onClick={() => navigate(-1)}
                >
                  Edit details
                </button>
              </div>

              <div className="sb-review-rider-content">
                <h3 className="sb-review-rider-name">
                  {rider?.name || "Guest Rider"}
                </h3>
                <p className="sb-review-rider-contact">
                  <span>{rider?.phone || "+91 90000 00000"}</span>
                  <span className="sb-meta-bullet">•</span>
                  <span>{rider?.email || "guest@example.com"}</span>
                </p>
                {rider?.instructions && (
                  <div className="sb-review-rider-instructions">
                    <p>
                      <strong>Instructions:</strong> {rider.instructions}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Promo Code Card */}
            <section className="sb-card sb-review-card" aria-label="Promo Code">
              <div className="sb-card-header-group">
                <div className="review-card-header">
                  <div className="sb-title-icon-container">
                    <MdTag className="sb-title-icon" />
                  </div>
                  <div className="sb-card-header-meta">
                    <h2 className="sb-card-title">Promo code</h2>
                  </div>
                </div>
              </div>

              <div className="sb-review-coupon-row">
                <input
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="Enter promo code"
                  className="sb-review-coupon-input"
                />
                <button
                  className="sb-review-coupon-apply-btn"
                  onClick={() => setPromo?.(Boolean(code.trim()))}
                >
                  APPLY
                </button>
              </div>
            </section>
          </div>

          {/* Sticky Price Summary Card */}
          <aside
            className="sb-card sb-summary-card var-review-summary-card"
            aria-labelledby="price-summary-heading"
          >
            <div className="sb-summary-header">
              <div className="sb-summary-title-group">
                <MdReceipt className="sb-summary-heading-icon" />
                <h4 id="price-summary-heading" className="sb-summary-title">
                  Price summary
                </h4>
              </div>
            </div>

            <div className="sb-review-price-rows-stack">
              <div className="sb-summary-row">
                <span className="sb-row-label">Base fare</span>
                <span className="sb-row-value">{money(fare.base)}</span>
              </div>
              <div className="sb-summary-row">
                <span className="sb-row-label">Taxes</span>
                <span className="sb-row-value">{money(fare.taxes)}</span>
              </div>
              <div className="sb-summary-row sb-review-row-highlight-green">
                <span className="sb-row-label">Promo discount</span>
                <span className="sb-row-value">
                  {promo ? `-${money(100)}` : money(0)}
                </span>
              </div>
              <div className="sb-summary-row">
                <span className="sb-row-label">Convenience fee</span>
                <span className="sb-row-value">{money(fare.convenience)}</span>
              </div>
            </div>

            <hr className="sb-summary-separator" />

            <div className="sb-review-row-total-final">
              <span className="sb-review-total-label">Total</span>
              <span className="sb-review-total-amount">
                {money(fare.total - totalSavings)}
              </span>
            </div>

            <div className="sb-review-savings-alert-box">
              <span className="sb-review-savings-alert-icon-tag">%</span>
              <div className="sb-review-savings-alert-text">
                <h6>You saved</h6>
                <p>{money(totalSavings)} on this booking</p>
              </div>
            </div>

            <button
              className="sb-continue-btn sb-review-pay-now-btn"
              onClick={() => navigate("/cab/payment")}
            >
              <MdLockOutline className="sb-review-btn-lock-icon" />
              <span>PROCEED TO PAYMENT</span>
            </button>

            <div className="sb-review-summary-security-footer">
              <span>Secure payments</span>
              <span className="sb-meta-bullet">•</span>
              <span>100% safe & reliable</span>
            </div>
          </aside>
        </div>

        {/* Bottom Trust Section */}
        <section
          className="sb-trust-container"
          aria-label="Trust and reliability features"
        >
          <div className="sb-trust-item">
            <div className="sb-trust-icon-outer">
              <MdSecurity className="sb-trust-icon" />
            </div>
            <div className="sb-trust-meta">
              <h6>Safe & Secure</h6>
              <p>Verified drivers & secure rides</p>
            </div>
          </div>

          <div className="sb-trust-item">
            <div className="sb-trust-icon-outer">
              <MdCurrencyRupee className="sb-trust-icon" />
            </div>
            <div className="sb-trust-meta">
              <h6>Best Price Guarantee</h6>
              <p>Get the best price, always</p>
            </div>
          </div>

          <div className="sb-trust-item">
            <div className="sb-trust-icon-outer">
              <MdAccessTime className="sb-trust-icon" />
            </div>
            <div className="sb-trust-meta">
              <h6>On-time Pickup</h6>
              <p>Reliable & on-time pickups</p>
            </div>
          </div>

          <div className="sb-trust-item">
            <div className="sb-trust-icon-outer">
              <MdSupportAgent className="sb-trust-icon" />
            </div>
            <div className="sb-trust-meta">
              <h6>24x7 Support</h6>
              <p>We're here to help you</p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
