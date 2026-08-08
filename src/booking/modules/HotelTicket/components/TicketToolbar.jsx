export default function TicketToolbar({
  onHome,
  onPrint,
  docType = "voucher",
  onDocTypeChange,
  viewMode = "customer",
  onViewModeChange,
  showAgentToggle = true,
  actions,
}) {
  return (
    <div className="ht-toolbar no-print">
      <div className="ht-toolbar__status">
        <span className="ht-toolbar__check" aria-hidden="true">
          <i className="bi bi-check-lg" />
        </span>
        <div>
          <h1>Booking confirmed</h1>
          <p>
            {docType === "invoice"
              ? "Tax invoice ready"
              : "Voucher ready · present at check-in"}
          </p>
        </div>
      </div>

      <div className="ht-toolbar__center">
        <div className="ht-tabs" role="tablist" aria-label="Document type">
          <button
            type="button"
            role="tab"
            aria-selected={docType === "voucher"}
            className={`ht-tab ${docType === "voucher" ? "is-active" : ""}`}
            onClick={() => onDocTypeChange?.("voucher")}
          >
            Voucher
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={docType === "invoice"}
            className={`ht-tab ${docType === "invoice" ? "is-active" : ""}`}
            onClick={() => onDocTypeChange?.("invoice")}
          >
            Invoice
          </button>
        </div>

        {showAgentToggle && (
          <div className="ht-view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`ht-view-btn ${viewMode === "customer" ? "is-active" : ""}`}
              onClick={() => onViewModeChange?.("customer")}
            >
              Customer
            </button>
            <button
              type="button"
              className={`ht-view-btn ${viewMode === "agent" ? "is-active" : ""}`}
              onClick={() => onViewModeChange?.("agent")}
            >
              Agent
            </button>
          </div>
        )}
      </div>

      <div className="ht-toolbar__actions">
        {actions}
        <button type="button" className="ht-btn ht-btn--ghost" onClick={onHome}>
          <i className="bi bi-house-door" /> Home
        </button>
        <button
          type="button"
          className="ht-btn ht-btn--primary"
          onClick={onPrint}
        >
          <i className="bi bi-printer" /> Print
        </button>
      </div>
    </div>
  );
}
