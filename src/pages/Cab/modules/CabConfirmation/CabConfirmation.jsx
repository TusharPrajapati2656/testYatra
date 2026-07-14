import { useNavigate } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { CAB_STEPS, defaultCabSearch, money } from "../../shared/cabData";
import Sedan from "../../../../assets/images/logo/sedan.png";
import "../CabSearchBar/CabSearchBar.css";

export default function CabConfirmation({ cabSearch, cabBooking, rider, confirmation }) {
  const navigate = useNavigate();
  const search = cabSearch || defaultCabSearch;
  const cab = cabBooking?.cab;

  return (
    <>
      <Header />
      <Stepper steps={CAB_STEPS} currentStep={4} variant="banded" />

      {/* Hero section: success icon + booking id on the left, headline + notice on the right */}
      <section className="sb-wrap cab-confirm-hero">
        <div className="cab-hero-left">
          <div className="cab-success-icon-wrap">
            <i className="bi bi-check-lg cab-success-icon" aria-hidden="true" />
          </div>
          <div className="cab-booking-id-card">
            <span className="cab-booking-id-label">Booking ID</span>
            <strong className="cab-booking-id-value">
              {confirmation?.bookingId || "CAB-908421"}
            </strong>
          </div>
        </div>

        <div className="cab-hero-right">
          <h1 className="cab-confirm-title">Cab Booking Confirmed!</h1>
          <p className="cab-confirm-subtitle">Thank you for booking with YatraB2B.</p>

          <div className="cab-notice-card" role="status">
            <span className="cab-notice-icon">
              <i className="bi bi-envelope-fill" aria-hidden="true" />
            </span>
            <p>
              <strong>Driver will be assigned closer to pickup.</strong>
              <br />
              Confirmation has been sent to {rider?.email || "your email"}.
            </p>
          </div>
        </div>
      </section>

      {/* Main details card */}
      <section className="sb-wrap">
        <article className="sb-card cab-confirm-card">
          <div className="cab-confirm-grid">
            {/* Trip Details */}
            <div className="cab-detail-col">
              <h4 className="cab-col-header">
                <span className="cab-col-icon"><i className="bi bi-geo-alt" aria-hidden="true" /></span>
                Trip Details
              </h4>

              <ul className="cab-timeline">
                <li className="cab-timeline-item">
                  <span className="cab-timeline-dot cab-timeline-dot-start" aria-hidden="true" />
                  <span className="cab-timeline-text">{search.pickup}</span>
                </li>
                <li className="cab-timeline-item">
                  <span className="cab-timeline-dot cab-timeline-dot-end" aria-hidden="true" />
                  <span className="cab-timeline-text">{search.drop}</span>
                </li>
              </ul>

              <div className="cab-chip-row">
                <span className="cab-chip">
                  <i className="bi bi-calendar3" aria-hidden="true" /> {search.pickupDate}
                </span>
                <span className="cab-chip">
                  <i className="bi bi-clock" aria-hidden="true" /> {search.pickupTime}
                </span>
                <span className="cab-chip">One way</span>
              </div>
            </div>

            {/* Cab Details */}
            <div className="cab-detail-col">
              <h4 className="cab-col-header">
                <span className="cab-col-icon"><i className="bi bi-car-front" aria-hidden="true" /></span>
                Cab Details
              </h4>

              <div className="cab-detail-media">
                <img src={Sedan} alt="Car logo" className="cab-detail-img-sm"/>
                <div>
                  <h5 className="cab-detail-name">{cab?.type || "Sedan"}</h5>
                  <p className="cab-detail-model">{cab?.model || "Dzire or similar"}</p>
                </div>
              </div>

              <div className="cab-specs-row">
                <span className="cab-spec-item">
                  <i className="bi bi-people" aria-hidden="true" /> {cab?.seats || 4} Seats
                </span>
                <span className="cab-spec-item">
                  <i className="bi bi-snow" aria-hidden="true" /> {cab?.ac === false ? "Non-AC" : "AC"}
                </span>
                <span className="cab-spec-item">
                  <i className="bi bi-clock-history" aria-hidden="true" /> ETA {cab?.eta || "9 min"}
                </span>
              </div>
            </div>

            {/* Rider Details */}
            <div className="cab-detail-col">
              <h4 className="cab-col-header">
                <span className="cab-col-icon"><i className="bi bi-person" aria-hidden="true" /></span>
                Rider Details
              </h4>

              <div className="cab-rider-info">
                <h5 className="cab-detail-name">{rider?.name || "Guest Rider"}</h5>
                <p>{rider?.phone || "+91 90000 00000"}</p>
                <p>{rider?.email || "guest@example.com"}</p>
              </div>

              <hr className="cab-divider" />

              <div className="cab-fare-block">
                <span className="cab-fare-label">Fare Paid</span>
                <strong className="cab-fare-amount">
                  {money(confirmation?.amount || cabBooking?.fare?.total || 1392)}
                </strong>
                <span className="cab-paid-status">
                  <i className="bi bi-check-circle-fill" aria-hidden="true" /> Paid successfully
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* Actions */}
        <div className="cab-success-actions">
          <button type="button" className="sb-btn sb-btn-outline sb-btn-lg">
            <i className="bi bi-calendar2-check" aria-hidden="true" /> Manage Booking
          </button>
          <button type="button" className="sb-btn sb-btn-outline sb-btn-lg">
            <i className="bi bi-download" aria-hidden="true" /> Download Voucher
          </button>
          <button
            type="button"
            className="sb-btn sb-btn-primary sb-btn-lg"
            onClick={() => navigate("/")}
          >
            <i className="bi bi-house-door" aria-hidden="true" /> Back to Home
          </button>
        </div>

        {/* Trust row */}
        <ul className="cab-trust-row">
          <li className="cab-trust-card">
            <span className="cab-trust-icon"><i className="bi bi-shield-check" aria-hidden="true" /></span>
            <div>
              <strong>Safe &amp; Secure</strong>
              <p>Verified drivers &amp; secure rides</p>
            </div>
          </li>
          <li className="cab-trust-card">
            <span className="cab-trust-icon"><i className="bi bi-currency-rupee" aria-hidden="true" /></span>
            <div>
              <strong>Best Price Guarantee</strong>
              <p>You get the best fare, always</p>
            </div>
          </li>
          <li className="cab-trust-card">
            <span className="cab-trust-icon"><i className="bi bi-clock" aria-hidden="true" /></span>
            <div>
              <strong>On-time Pickup</strong>
              <p>Reliable &amp; always on time</p>
            </div>
          </li>
          <li className="cab-trust-card">
            <span className="cab-trust-icon"><i className="bi bi-headset" aria-hidden="true" /></span>
            <div>
              <strong>24x7 Support</strong>
              <p>We're here to help you</p>
            </div>
          </li>
        </ul>
      </section>
    </>
  );
}
