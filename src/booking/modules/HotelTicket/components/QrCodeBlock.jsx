export default function QrCodeBlock({ qrUrl, bookingId, voucherNo }) {
  if (!qrUrl) return null;

  return (
    <aside className="ht-qr" aria-label="Booking verification QR code">
      <img src={qrUrl} alt={`QR code for booking ${bookingId}`} width={112} height={112} />
      <div className="ht-qr__meta">
        <span>Scan to verify</span>
        <strong>{voucherNo}</strong>
      </div>
    </aside>
  );
}
