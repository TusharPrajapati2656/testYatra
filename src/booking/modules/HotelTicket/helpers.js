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