import { formatCurrency } from "../helpers";

const ROW_ICONS = {
  "Base fare": "bi-tag",
  "Taxes & fees": "bi-percent",
  Discount: "bi-gift",
  "Net fare": "bi-truck",
  "Agent margin": "bi-graph-up-arrow",
  "Selling price": "bi-cash-stack",
};

export default function PriceBreakdown({
  pricing,
  paymentMode,
  viewMode = "customer",
  gst,
}) {
  const isAgent = viewMode === "agent";
  const {
    baseFare = 0,
    taxes = 0,
    discount = 0,
    agentMargin = 0,
    netFare = 0,
    sellingPrice = 0,
    grandTotal = 0,
  } = pricing || {};

  const rows = [
    { label: "Base fare", value: baseFare, show: true },
    { label: "Taxes & fees", value: taxes, show: true },
    {
      label: "Discount",
      value: discount > 0 ? -discount : 0,
      show: discount > 0,
      muted: true,
    },
    { label: "Net fare", value: netFare, show: isAgent, agentOnly: true },
    {
      label: "Agent margin",
      value: agentMargin,
      show: isAgent,
      agentOnly: true,
      accent: true,
    },
    {
      label: "Selling price",
      value: sellingPrice || grandTotal,
      show: isAgent,
      agentOnly: true,
    },
  ].filter((r) => r.show);

  return (
    <section className="ht-price" aria-label="Price breakdown">
      <div className="ht-price__head">
        <h3>
          <span className="ht-ico">
            <i className="bi bi-receipt" aria-hidden="true" />
          </span>
          Price breakdown
        </h3>
        {isAgent && <em className="ht-price__badge">Agent view</em>}
      </div>

      <ul className="ht-price__list">
        {rows.map((row) => (
          <li
            key={row.label}
            className={[
              row.agentOnly ? "is-agent" : "",
              row.accent ? "is-accent" : "",
              row.muted ? "is-muted" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span>
              <i
                className={`bi ${ROW_ICONS[row.label] || "bi-dot"}`}
                aria-hidden="true"
              />
              {row.label}
            </span>
            <strong>{formatCurrency(row.value)}</strong>
          </li>
        ))}
      </ul>

      <div className="ht-price__total">
        <div className="ht-price__total-meta">
          <span>
            <i className="bi bi-wallet2" aria-hidden="true" /> Total paid
          </span>
          {paymentMode && (
            <small>
              <i className="bi bi-credit-card" aria-hidden="true" /> {paymentMode}
            </small>
          )}
        </div>
        <strong>{formatCurrency(grandTotal)}</strong>
      </div>

      {gst?.gstin && (
        <div className="ht-price__gst">
          <span>
            <i className="bi bi-building" aria-hidden="true" /> GSTIN {gst.gstin}
          </span>
          {gst.hsn && (
            <span>
              <i className="bi bi-upc" aria-hidden="true" /> HSN {gst.hsn}
            </span>
          )}
          {(gst.cgstRate > 0 || gst.sgstRate > 0) && (
            <span>
              <i className="bi bi-percent" aria-hidden="true" /> CGST {gst.cgstRate}% +
              SGST {gst.sgstRate}%
            </span>
          )}
          {gst.igstRate > 0 && (
            <span>
              <i className="bi bi-percent" aria-hidden="true" /> IGST {gst.igstRate}%
            </span>
          )}
        </div>
      )}
    </section>
  );
}
