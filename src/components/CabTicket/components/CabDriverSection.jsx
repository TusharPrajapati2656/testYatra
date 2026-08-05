export default function CabDriverSection({ cab, driver, rider }) {
  const otpDigits = (cab?.startOtp || "7284").split("");

  return (
    <section className="ct-driver-grid">
      {/* Cab & Driver Details */}
      <div className="ct-card">
        <h3 className="ct-card-title">
          <i className="bi bi-car-front" aria-hidden="true" /> Cab &amp; Driver Details
        </h3>

        <div className="ct-cab-row">
          <div className="ct-cab-icon-wrap">
            <i className="bi bi-car-front-fill ct-cab-icon" aria-hidden="true" />
          </div>
          <div className="ct-cab-info">
            <strong className="ct-cab-category">{cab.category}</strong>
            <p className="ct-cab-model">{cab.model}</p>
            <div className="ct-cab-specs">
              <span><i className="bi bi-people" /> {cab.seats} Seater</span>
              <span><i className="bi bi-snow" /> {cab.ac ? "AC" : "Non-AC"}</span>
              <span><i className="bi bi-bag" /> {cab.luggage}</span>
              {cab.numberPlate && <span><i className="bi bi-badge-ad" /> {cab.numberPlate}</span>}
            </div>
          </div>
        </div>

        <div className="ct-driver-row">
          <div className="ct-driver-avatar">
            <i className="bi bi-person-circle" aria-hidden="true" />
          </div>
          <div className="ct-driver-info">
            <strong>{driver.name}</strong>
            <p><i className="bi bi-telephone-fill" /> {driver.phone}</p>
            <p>
              <i className="bi bi-star-fill ct-star" /> {driver.rating} · {driver.trips} trips
            </p>
          </div>
        </div>

        {/* OTP Box */}
        <div className="ct-otp-box">
          <div className="ct-otp-label-row">
            <i className="bi bi-lock-fill" aria-hidden="true" />
            <span>Start Trip OTP</span>
          </div>
          <div className="ct-otp-digits">
            {otpDigits.map((digit, index) => (
              <span key={index} className="ct-otp-digit">{digit}</span>
            ))}
          </div>
          <p className="ct-otp-hint">Share this OTP with driver to start your trip</p>
        </div>
      </div>

      {/* Passenger Details */}
      <div className="ct-card">
        <h3 className="ct-card-title">
          <i className="bi bi-person-badge" aria-hidden="true" /> Passenger Details
        </h3>
        <div className="ct-info-grid">
          <div className="ct-info-item">
            <span className="ct-info-label">Name</span>
            <strong className="ct-info-val">{rider.name}</strong>
          </div>
          <div className="ct-info-item">
            <span className="ct-info-label">Phone</span>
            <strong className="ct-info-val">{rider.phone}</strong>
          </div>
          <div className="ct-info-item ct-info-full">
            <span className="ct-info-label">Email</span>
            <strong className="ct-info-val">{rider.email}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
