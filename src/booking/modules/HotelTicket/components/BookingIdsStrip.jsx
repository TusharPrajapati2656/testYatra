export default function BookingIdsStrip({ bookingId, hotelConfirmationNo }) {
  return (
    <section className="ht-ids" aria-label="Booking identifiers">
      <span className="ht-badge">
        <i className="bi bi-patch-check-fill" aria-hidden="true" /> Confirmed
      </span>
      <div>
        <span>Booking ID</span>
        <strong>{bookingId}</strong>
      </div>
      <div>
        <span>Hotel confirmation</span>
        <strong className="ht-ids__accent">{hotelConfirmationNo}</strong>
      </div>
    </section>
  );
}
