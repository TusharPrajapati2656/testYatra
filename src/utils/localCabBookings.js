const STORAGE_KEY = "yatra-local-cab-bookings";

export function saveLocalCabBooking({ search, cab, rider, amount, referenceId }) {
  const booking = {
    id: `local-cab-${Date.now()}`,
    bookingRef: referenceId || `CAB${Date.now().toString(36).toUpperCase()}`,
    type: "cab",
    status: "Confirmed",
    amount,
    currency: "INR",
    title: `${search?.pickup || "Pickup"} → ${search?.drop || "Drop"}`,
    subtitle: cab?.name || cab?.type || "Cab booking",
    travellerName: rider?.name || "Guest Traveller",
    travelDate: search?.pickupDate || new Date().toISOString().slice(0, 10),
    createdAt: new Date().toISOString(),
  };
  const current = getLocalCabBookings();
  localStorage.setItem(STORAGE_KEY, JSON.stringify([booking, ...current]));
  return booking;
}

export function getLocalCabBookings() {
  try {
    const bookings = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(bookings) ? bookings : [];
  } catch {
    return [];
  }
}
