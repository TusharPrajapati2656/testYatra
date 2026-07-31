export default function BookingIdsStrip({
  bookingId,
  hotelConfirmationNo,
  paymentDate,
  paymentMode,
}) {
  return (
    <section className="ht-ids" aria-label="Booking identifiers">
      <div>
        <span>Booking ID</span>
        <strong>{bookingId}</strong>
      </div>
      <div>
        <span>Hotel confirmation</span>
        <strong className="ht-ids__accent">{hotelConfirmationNo}</strong>
      </div>
      <div>
        <span>Paid on</span>
        <strong>{paymentDate}</strong>
      </div>
      <div>
        <span>Payment</span>
        <strong>{paymentMode}</strong>
      </div>
    </section>
  );
}