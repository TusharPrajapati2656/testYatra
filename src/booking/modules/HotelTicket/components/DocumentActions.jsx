import { useCallback, useState } from "react";
import {
  copyToClipboard,
  buildWhatsAppShareUrl,
  buildMailtoUrl,
} from "../helpers";
import { COMPANY } from "../constants";

/** Compact icon-only action cluster for toolbar / secondary bar */
export default function DocumentActions({
  docType = "voucher",
  bookingId,
  voucherNo,
  invoiceNo,
  customerName,
  leadGuestName,
  hotelName,
  checkInDate,
  totalPaid,
  guestPhone,
  guestEmail,
  onPrint,
  compact = false,
}) {
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}?bookingId=${encodeURIComponent(bookingId)}&doc=${docType}`
      : "";

  const shareMessage = [
    `🏨 *${COMPANY.name} — Hotel ${docType === "invoice" ? "Invoice" : "Voucher"}*`,
    `📍 ${COMPANY.address} · 📞 ${COMPANY.phoneDisplay}${COMPANY.gstin ? ` · GSTIN ${COMPANY.gstin}` : ""}`,
    `----------------------------------------`,
    `Booking ID: ${bookingId}`,
    docType === "invoice"
      ? `Invoice No: ${invoiceNo}`
      : `Voucher No: ${voucherNo}`,
    `Guest: ${leadGuestName || customerName}`,
    `Hotel: ${hotelName}`,
    `Check-in: ${checkInDate}`,
    `Amount: ₹${Number(totalPaid).toLocaleString("en-IN")}`,
    shareUrl ? `View Document: ${shareUrl}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2000);
  }, []);

  const handleDownloadPdf = useCallback(() => {
    onPrint?.();
    showToast("Print → Save as PDF");
  }, [onPrint, showToast]);

  const handleWhatsApp = useCallback(() => {
    window.open(
      buildWhatsAppShareUrl({ phone: guestPhone, message: shareMessage }),
      "_blank",
      "noopener,noreferrer",
    );
  }, [guestPhone, shareMessage]);

  const handleEmail = useCallback(() => {
    window.location.href = buildMailtoUrl({
      to: guestEmail || "",
      subject: `Hotel ${docType === "invoice" ? "Invoice" : "Voucher"} — ${bookingId}`,
      body: shareMessage,
    });
  }, [guestEmail, docType, bookingId, shareMessage]);

  const handleCopyLink = useCallback(async () => {
    try {
      await copyToClipboard(shareUrl || shareMessage);
      setCopied(true);
      showToast("Link copied");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast("Copy failed");
    }
  }, [shareUrl, shareMessage, showToast]);

  const btnClass = compact ? "ht-icon-btn" : "ht-btn ht-btn--ghost";

  return (
    <div className={`ht-doc-actions ${compact ? "ht-doc-actions--compact" : ""} no-print`}>
      <div className="ht-doc-actions__group">
        <button
          type="button"
          className={btnClass}
          onClick={handleDownloadPdf}
          title="Download PDF"
          aria-label="Download PDF"
        >
          <i className="bi bi-file-earmark-pdf" aria-hidden="true" />
          {!compact && " PDF"}
        </button>
        <button
          type="button"
          className={btnClass}
          onClick={handleWhatsApp}
          title="WhatsApp"
          aria-label="Share via WhatsApp"
        >
          <i className="bi bi-whatsapp" aria-hidden="true" />
          {!compact && " WhatsApp"}
        </button>
        <button
          type="button"
          className={btnClass}
          onClick={handleEmail}
          title="Email"
          aria-label="Email document"
        >
          <i className="bi bi-envelope" aria-hidden="true" />
          {!compact && " Email"}
        </button>
        <button
          type="button"
          className={btnClass}
          onClick={handleCopyLink}
          title="Copy link"
          aria-label="Copy link"
        >
          <i
            className={`bi ${copied ? "bi-check2" : "bi-link-45deg"}`}
            aria-hidden="true"
          />
          {!compact && (copied ? " Copied" : " Copy")}
        </button>
      </div>
      {toast && (
        <div className="ht-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
