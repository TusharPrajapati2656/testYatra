export default function BookingIdsStrip({ bookingId, cabConfirmationNo }) {
  return (
    <section className="ct-ids" aria-label="Booking identifiers">
      <span className="ct-badge">
        <i className="bi bi-shield-check-fill" aria-hidden="true" /> CONFIRMED
      </span>
      <div>
        <span>Booking ID</span>
        <strong>{bookingId}</strong>
      </div>
      <div>
        <span>Cab Reference</span>
        <strong className="ct-ids__accent">{cabConfirmationNo}</strong>
      </div>
    </section>
  );
}
