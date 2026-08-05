export default function TicketToolbar({ onHome, onPrint, onDownload }) {
  return (
    <div className="ct-toolbar no-print">
      <div className="ct-toolbar__status">
        <span className="ct-toolbar__check" aria-hidden="true">
          <i className="bi bi-check-lg" />
        </span>
        <div>
          <h1>Cab Booking Confirmed!</h1>
          <p>Your cab is reserved · Present Start OTP to driver at pickup</p>
        </div>
      </div>
      <div className="ct-toolbar__actions">
        <button type="button" className="ct-btn ct-btn--ghost" onClick={onHome}>
          <i className="bi bi-house-door" /> Home
        </button>
        {onDownload && (
          <button type="button" className="ct-btn ct-btn--secondary" onClick={onDownload}>
            <i className="bi bi-file-earmark-pdf" /> Save PDF
          </button>
        )}
        <button
          type="button"
          className="ct-btn ct-btn--primary"
          onClick={onPrint}
        >
          <i className="bi bi-printer" /> Print Voucher
        </button>
      </div>
    </div>
  );
}