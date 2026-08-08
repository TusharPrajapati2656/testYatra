/**
 * Quote domain helpers — IDs, pricing, snapshots, status, WhatsApp payload.
 */

export const QUOTE_STATUSES = ["draft", "shared", "booked", "expired"];
export const MAX_QUOTE_HOTELS = 5;
export const TAX_RATE = 0.12;

export function generateQuoteId() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `QT-${ts}-${rand}`;
}

export function defaultValidity(days = 7) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

export function calculateHotelPricing(hotel, marginType, marginVal) {
  const basePrice = Number(hotel.price ?? hotel.originalPrice) || 0;
  const margin = Number(marginVal) || 0;
  const added =
    marginType === "percent" ? Math.round((basePrice * margin) / 100) : margin;
  const finalPrice = basePrice + added;
  const taxes = Math.round(finalPrice * TAX_RATE);
  const total = finalPrice + taxes;
  return {
    originalPrice: basePrice,
    margin,
    marginType,
    added,
    finalPrice,
    taxes,
    total,
    marginLabel:
      marginType === "percent" ? `+${margin}%` : `+₹${margin.toLocaleString("en-IN")}`,
  };
}

/**
 * Build a serializable hotel line-item for a saved quote.
 */
export function snapshotHotel(hotel, marginType, marginVal) {
  const pricing = calculateHotelPricing(hotel, marginType, marginVal);
  return {
    id: hotel.id,
    name: hotel.name,
    location: hotel.location,
    imageUrl: hotel.imageUrl,
    starRating: hotel.starRating,
    rating: hotel.rating,
    amenities: (hotel.amenities || []).slice(0, 8),
    roomType:
      hotel.roomType ||
      hotel.raw?.roomType ||
      (hotel.roomAmenities?.[0] ? `Room · ${hotel.roomAmenities[0]}` : "Standard Room"),
    ...pricing,
  };
}

export function buildQuotePayload({
  existingId,
  title,
  status = "draft",
  notes = "",
  customerName,
  agentName,
  customerPhone = "",
  customerEmail = "",
  searchDetails = {},
  marginType = "fixed",
  globalMargin = 0,
  customMargins = {},
  hotels = [],
  validUntil,
}) {
  const now = new Date().toISOString();
  const hotelSnapshots = hotels.slice(0, MAX_QUOTE_HOTELS).map((h) => {
    const m =
      customMargins[h.id] !== undefined ? customMargins[h.id] : globalMargin;
    return snapshotHotel(h, marginType, m);
  });

  const totals = hotelSnapshots.reduce(
    (acc, h) => {
      acc.base += h.originalPrice;
      acc.selling += h.finalPrice;
      acc.taxes += h.taxes;
      acc.grand += h.total;
      return acc;
    },
    { base: 0, selling: 0, taxes: 0, grand: 0 }
  );

  return {
    id: existingId || generateQuoteId(),
    title:
      title?.trim() ||
      `Quote · ${searchDetails.city || "Hotels"} · ${hotels.length} stay${hotels.length !== 1 ? "s" : ""}`,
    status,
    notes: notes || "",
    customerName: customerName || "Valued Guest",
    agentName: agentName || "YatraB2B Partner Agent",
    customerPhone,
    customerEmail,
    searchDetails: {
      city: searchDetails.city || searchDetails.destination || "",
      checkIn: searchDetails.checkIn || searchDetails.checkInDate || "",
      checkOut: searchDetails.checkOut || searchDetails.checkOutDate || "",
      adults: searchDetails.adults || searchDetails.guests || 2,
      rooms: searchDetails.rooms || 1,
    },
    marginType,
    globalMargin: Number(globalMargin) || 0,
    customMargins: { ...customMargins },
    hotels: hotelSnapshots,
    totals,
    validUntil: validUntil || defaultValidity(),
    createdAt: now,
    updatedAt: now,
    sharedAt: status === "shared" ? now : null,
  };
}

export function refreshQuoteStatus(quote) {
  if (!quote) return quote;
  if (quote.status === "booked") return quote;
  if (quote.validUntil && new Date(quote.validUntil) < new Date()) {
    return { ...quote, status: "expired" };
  }
  return quote;
}

export function formatQuoteDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

export function formatQuoteDateTime(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

export function statusLabel(status) {
  const map = {
    draft: "Draft",
    shared: "Shared",
    booked: "Booked",
    expired: "Expired",
  };
  return map[status] || status;
}

export function buildWhatsAppMessage(quote) {
  const sd = quote.searchDetails || {};
  const datesStr =
    sd.checkIn && sd.checkOut
      ? `${sd.checkIn} to ${sd.checkOut}`
      : sd.checkIn || "Upcoming Stay";

  let text = `🏢 *YATRA B2B PRIVATE LIMITED*\n`;
  text += `📍 Sultanpur, New Delhi · 📞 +91 99580 000514 · GSTIN 07AABCY1234D1Z5\n`;
  text += `----------------------------------------\n`;
  text += `🏨 *HOTEL QUOTE SUMMARY*\n`;
  text += `🔖 *Quote ID:* ${quote.id}\n`;
  text += `👤 *Guest:* ${quote.customerName}\n`;
  if (quote.customerPhone) text += `📞 *Guest Phone:* ${quote.customerPhone}\n`;
  text += `💼 *Agent:* ${quote.agentName}\n`;
  if (sd.city) text += `📍 *City:* ${sd.city}\n`;
  text += `📅 *Dates:* ${datesStr}\n`;
  if (sd.adults) text += `👥 *Guests:* ${sd.adults} · Rooms: ${sd.rooms || 1}\n`;
  text += `----------------------------------------\n\n`;

  (quote.hotels || []).forEach((hotel, idx) => {
    const stars = Array.from({ length: hotel.starRating || 4 })
      .map(() => "⭐")
      .join("");
    text += `${idx + 1}️⃣ *${hotel.name}* ${stars}\n`;
    text += `📍 ${hotel.location}\n`;
    if (hotel.roomType) text += `🛏 ${hotel.roomType}\n`;
    text += `💰 ~₹${Number(hotel.originalPrice).toLocaleString("en-IN")}~ *₹${Number(hotel.finalPrice).toLocaleString("en-IN")} / night*\n`;
    text += `   Taxes ₹${Number(hotel.taxes).toLocaleString("en-IN")} · Total ₹${Number(hotel.total).toLocaleString("en-IN")}\n`;
    if (hotel.amenities?.length) {
      text += `✨ ${hotel.amenities.slice(0, 3).join(", ")}\n`;
    }
    text += `\n`;
  });

  if (quote.totals) {
    text += `----------------------------------------\n`;
    text += `🧾 *Grand total (all options):* ₹${Number(quote.totals.grand).toLocaleString("en-IN")}\n`;
  }
  if (quote.validUntil) {
    text += `⏳ *Valid until:* ${formatQuoteDate(quote.validUntil)}\n`;
  }
  if (quote.notes) text += `📝 ${quote.notes}\n`;
  text += `----------------------------------------\n`;
  text += `📞 *Reply to confirm & book your stay!*`;

  return text;
}

export function shareQuoteViaWhatsApp(quote) {
  const msg = buildWhatsAppMessage(quote);
  const rawPhone = quote?.customerPhone ? String(quote.customerPhone).trim() : "";
  let cleanPhone = rawPhone.replace(/[^0-9]/g, "");
  if (cleanPhone.length === 10) {
    cleanPhone = `91${cleanPhone}`;
  }
  const phoneParam = cleanPhone ? `phone=${encodeURIComponent(cleanPhone)}&` : "";
  const url = `https://api.whatsapp.com/send?${phoneParam}text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

export function sortQuotes(list, sortKey) {
  const arr = [...list];
  switch (sortKey) {
    case "oldest":
      return arr.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    case "updated":
      return arr.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    case "title":
      return arr.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    case "validity":
      return arr.sort(
        (a, b) => new Date(a.validUntil || 0) - new Date(b.validUntil || 0)
      );
    case "newest":
    default:
      return arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
}

export function filterQuotes(list, { query = "", status = "all" } = {}) {
  let result = list.map(refreshQuoteStatus);
  if (status && status !== "all") {
    result = result.filter((q) => q.status === status);
  }
  if (query.trim()) {
    const q = query.trim().toLowerCase();
    result = result.filter(
      (item) =>
        item.id.toLowerCase().includes(q) ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.customerName || "").toLowerCase().includes(q) ||
        (item.agentName || "").toLowerCase().includes(q) ||
        (item.searchDetails?.city || "").toLowerCase().includes(q) ||
        (item.hotels || []).some((h) =>
          (h.name || "").toLowerCase().includes(q)
        )
    );
  }
  return result;
}
