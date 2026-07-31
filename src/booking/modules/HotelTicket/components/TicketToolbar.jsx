export default function TicketToolbar({ onHome, onPrint }) {
  return (
    <div className="ht-toolbar no-print">
      <div className="ht-toolbar__status">
        <span className="ht-toolbar__check" aria-hidden="true">
          <i className="bi bi-check-lg" />
        </span>
        <div>
          <h1>Booking confirmed</h1>
          <p>Voucher ready · present at check-in</p>
        </div>
      </div>
      <div className="ht-toolbar__actions">
        <button type="button" className="ht-btn ht-btn--ghost" onClick={onHome}>
          <i className="bi bi-house-door" /> Home
        </button>
        <button
          type="button"
          className="ht-btn ht-btn--primary"
          onClick={onPrint}
        >
          <i className="bi bi-printer" /> Print voucher
        </button>
      </div>
    </div>
  );
}