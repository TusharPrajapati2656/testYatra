export default function BookingSummary({
  supplierName,
  specialRequests,
  cancellationPolicy,
  viewMode = "customer",
}) {
  const showSupplier = viewMode === "agent" && supplierName;
  if (!cancellationPolicy && !specialRequests && !showSupplier) return null;

  return (
    <section className="ht-policies" aria-label="Booking policies">
      <div className="ht-section-title">
        <span className="ht-ico">
          <i className="bi bi-file-earmark-text" aria-hidden="true" />
        </span>
        Policies &amp; notes
      </div>
      <div className="ht-policies__grid">
        {cancellationPolicy && (
          <article className="ht-policy ht-policy--cancel">
            <header className="ht-policy__head">
              <span className="ht-policy__icon">
                <i className="bi bi-shield-exclamation" aria-hidden="true" />
              </span>
              <h3>Cancellation policy</h3>
            </header>
            <p>{cancellationPolicy}</p>
          </article>
        )}

        {specialRequests && (
          <article className="ht-policy ht-policy--request">
            <header className="ht-policy__head">
              <span className="ht-policy__icon">
                <i className="bi bi-chat-left-heart" aria-hidden="true" />
              </span>
              <h3>Special requests</h3>
            </header>
            <p>{specialRequests}</p>
          </article>
        )}

        {showSupplier && (
          <article className="ht-policy ht-policy--agent">
            <header className="ht-policy__head">
              <span className="ht-policy__icon">
                <i className="bi bi-building" aria-hidden="true" />
              </span>
              <h3>Supplier</h3>
            </header>
            <p>{supplierName}</p>
          </article>
        )}
      </div>
    </section>
  );
}
