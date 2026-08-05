export default function CabTripSection({ trip }) {
  const fromCity = trip.from ? trip.from.split(",")[0] : "Pickup";
  const toCity = trip.to ? trip.to.split(",")[0] : "Drop";

  return (
    <section className="ct-trip-section">
      {/* Route Banner */}
      <div className="ct-route-banner">
        <div className="ct-route-point">
          <i className="bi bi-geo-alt-fill ct-route-dot-from" aria-hidden="true" />
          <div>
            <span className="ct-route-tag">PICKUP LOCATION</span>
            <p className="ct-route-city">{fromCity}</p>
            <p className="ct-route-addr">{trip.from}</p>
          </div>
        </div>

        <div className="ct-route-line-wrap">
          <span className="ct-route-dist">{trip.distance}</span>
          <div className="ct-route-line">
            <span className="ct-route-line-dot" />
            <span className="ct-route-line-track" />
            <i className="bi bi-car-front-fill ct-route-car" aria-hidden="true" />
            <span className="ct-route-line-track" />
            <span className="ct-route-line-dot" />
          </div>
          <span className="ct-route-dur">{trip.duration}</span>
        </div>

        <div className="ct-route-point ct-route-point-right">
          <i className="bi bi-flag-fill ct-route-dot-to" aria-hidden="true" />
          <div>
            <span className="ct-route-tag">DROP LOCATION</span>
            <p className="ct-route-city">{toCity}</p>
            <p className="ct-route-addr">{trip.to}</p>
          </div>
        </div>
      </div>

      {/* Timing Strip */}
      <div className="ct-timing-strip">
        <div className="ct-timing-item">
          <i className="bi bi-calendar-event" aria-hidden="true" />
          <div>
            <span className="ct-timing-label">Pickup Date</span>
            <strong className="ct-timing-val">{trip.pickupDate}</strong>
          </div>
        </div>
        <div className="ct-timing-divider" />
        <div className="ct-timing-item">
          <i className="bi bi-clock-fill" aria-hidden="true" />
          <div>
            <span className="ct-timing-label">Pickup Time</span>
            <strong className="ct-timing-val">{trip.pickupTime}</strong>
          </div>
        </div>
        <div className="ct-timing-divider" />
        <div className="ct-timing-item">
          <i className="bi bi-signpost-split" aria-hidden="true" />
          <div>
            <span className="ct-timing-label">Trip Type</span>
            <strong className="ct-timing-val">{trip.type}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
