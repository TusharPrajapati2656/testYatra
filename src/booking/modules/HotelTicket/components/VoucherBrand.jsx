import brandLogo from "../../../../assets/images/logo/logo-dark.png";
import { COMPANY } from "../constants";

export default function VoucherBrand({
  bookingId,
  hotelConfirmationNo,
  voucherNo,
  invoiceNo,
  docType = "voucher",
  bookingDate,
  bookingStatus,
  qrUrl,
}) {
  const primaryNo = docType === "invoice" ? invoiceNo : voucherNo;
  const primaryLabel = docType === "invoice" ? "Invoice No." : "Voucher No.";

  const idCells = [
    { label: "Booking ID", value: bookingId, icon: "bi-hash" },
    {
      label: primaryLabel,
      value: primaryNo,
      icon: "bi-ticket-perforated",
      accent: true,
    },
    {
      label: "Hotel Conf.",
      value: hotelConfirmationNo,
      icon: "bi-building-check",
    },
    bookingDate
      ? { label: "Booked On", value: bookingDate, icon: "bi-calendar-check" }
      : null,
  ].filter(Boolean);

  return (
    <header className="ht-brand">
      <div className="ht-brand__left">
        <div className="ht-brand__logo">
          <img
            src={COMPANY.logoPath}
            alt="YatraB2B"
            className="ht-brand__img"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <img src={brandLogo} alt="YatraB2B" className="ht-brand__fallback" />
        </div>
        <div className="ht-brand__meta">
          <strong>{COMPANY.name}</strong>
          <span>
            <i className="bi bi-geo-alt" aria-hidden="true" /> {COMPANY.address}
          </span>
          <span>
            <i className="bi bi-telephone" aria-hidden="true" />{" "}
            {COMPANY.phoneDisplay}
          </span>
          <span>
            {COMPANY.gstin ? (
              <>
                {" · "}
                <i className="bi bi-receipt" aria-hidden="true" /> GSTIN{" "}
                {COMPANY.gstin}
              </>
            ) : null}
          </span>
        </div>
      </div>

      <div className="ht-brand__right">
        <div className="ht-ids" aria-label="Booking identifiers">
          {idCells.map((cell) => (
            <div
              key={cell.label}
              className={[
                "ht-ids__cell",
                cell.accent ? "ht-ids__cell--accent" : "",
                cell.status ? "ht-ids__cell--status" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span>
                <i className={`bi ${cell.icon}`} aria-hidden="true" />
                {cell.label}
              </span>
              <strong
                className={
                  cell.accent
                    ? "ht-ids__accent"
                    : cell.status
                      ? "ht-status ht-status--ok"
                      : ""
                }
              >
                {cell.value}
              </strong>
            </div>
          ))}
        </div>
        {docType === "voucher" && qrUrl && (
          <div className="ht-qr">
            <img
              src={qrUrl}
              alt={`QR ${bookingId}`}
              style={{ width: "60px", height: "60px" }}
            />
          </div>
        )}
      </div>
    </header>
  );
}
