import { dateLabel } from "../../shared/bookingData";

export function formatDate(iso) {
  if (!iso) return "—";
  try {
    return (
      dateLabel?.(iso) ||
      new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    );
  } catch {
    return iso;
  }
}

export function formatPaidAt(value) {
  const d = value ? new Date(value) : new Date();
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatCurrency(amount) {
  const n = Number(amount);
  if (Number.isNaN(n)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function resolveHotelImage(hotel) {
  return (
    hotel?.images?.[0] ||
    hotel?.hotelImage ||
    hotel?.image ||
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80"
  );
}

export function resolveHotelAddress(hotel) {
  return (
    hotel?.address ||
    [hotel?.area, hotel?.city].filter(Boolean).join(", ") ||
    "—"
  );
}

export function buildOccupancyLabel({ adults, children, roomsCount }) {
  return [
    `${adults} Adult${adults > 1 ? "s" : ""}`,
    children > 0 ? `${children} Child${children > 1 ? "ren" : ""}` : null,
    `${roomsCount} Room${roomsCount > 1 ? "s" : ""}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

export function generateBookingId() {
  return `YT-HTL-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function generateConfirmationNo() {
  return `CFM-${Math.floor(10000000 + Math.random() * 90000000)}`;
}

export function generateVoucherNo(bookingId) {
  const suffix = String(bookingId || "")
    .replace(/\D/g, "")
    .slice(-6);
  return `VCH-${suffix || Math.floor(100000 + Math.random() * 900000)}`;
}

export function generateInvoiceNo(bookingId) {
  const suffix = String(bookingId || "")
    .replace(/\D/g, "")
    .slice(-6);
  const year = new Date().getFullYear();
  return `INV/${year}/${suffix || Math.floor(100000 + Math.random() * 900000)}`;
}

export function buildGuestName(guest) {
  if (!guest) return "Mr Rahul Sharma";
  if (typeof guest === "string" && guest.trim()) return guest;
  const title = guest.title || "";
  const first = guest.first || guest.firstName || guest.givenName || "";
  const last = guest.last || guest.lastName || guest.surname || "";
  const full = [title, first, last].filter(Boolean).join(" ");
  if (full.trim()) return full;
  if (guest.name && String(guest.name).trim()) return guest.name;
  if (guest.fullName && String(guest.fullName).trim()) return guest.fullName;
  return "Mr Rahul Sharma";
}

export function buildQrPayload({ bookingId, voucherNo, checkIn, hotelName }) {
  return JSON.stringify({
    type: "hotel_voucher",
    bookingId,
    voucherNo,
    checkIn,
    hotel: hotelName,
    issuedAt: new Date().toISOString(),
  });
}

export function qrImageUrl(payload, size = 120) {
  const data = encodeURIComponent(payload);
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${data}&margin=8`;
}

export function persistVoucherDoc(bookingId, doc) {
  try {
    const raw = sessionStorage.getItem("hotel_voucher_docs");
    const store = raw ? JSON.parse(raw) : {};
    store[bookingId] = { ...doc, updatedAt: new Date().toISOString() };
    sessionStorage.setItem("hotel_voucher_docs", JSON.stringify(store));
  } catch (err) {
    console.error("Failed to persist voucher document", err);
  }
}

export function loadVoucherDoc(bookingId) {
  try {
    const raw = sessionStorage.getItem("hotel_voucher_docs");
    if (!raw) return null;
    const store = JSON.parse(raw);
    return store[bookingId] || null;
  } catch {
    return null;
  }
}

export function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text);
  }
  const el = document.createElement("textarea");
  el.value = text;
  el.setAttribute("readonly", "");
  el.style.position = "absolute";
  el.style.left = "-9999px";
  document.body.appendChild(el);
  el.select();
  document.execCommand("copy");
  document.body.removeChild(el);
  return Promise.resolve();
}

export function buildWhatsAppShareUrl({ phone, message }) {
  const text = encodeURIComponent(message);
  const num = phone ? String(phone).replace(/\D/g, "") : "";
  return num
    ? `https://wa.me/${num}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

export function buildMailtoUrl({ to, subject, body }) {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  return `mailto:${to || ""}?${params.toString()}`;
}
