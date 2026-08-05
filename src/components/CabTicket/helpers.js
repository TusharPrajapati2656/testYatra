import { dateLabel } from "../../booking/shared/bookingData";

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

export function generateCabBookingId() {
  return `YTB-CAB-${Math.floor(1000000 + Math.random() * 9000000)}`;
}

export function generateCabConfirmationNo() {
  return `CFM-CAB-${Math.floor(10000000 + Math.random() * 90000000)}`;
}

export function generateStartOtp() {
  return `${Math.floor(1000 + Math.random() * 9000)}`;
}

// Backwards compatibility aliases
export const generateBookingId = generateCabBookingId;
export const generateConfirmationNo = generateCabConfirmationNo;
export function resolveHotelImage() { return ""; }
export function resolveHotelAddress() { return ""; }
export function buildOccupancyLabel() { return ""; }