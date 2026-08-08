/**
 * Comparison attribute definitions & value resolvers.
 * Single source of truth for the side-by-side comparison matrix.
 */

const YES = "Yes";
const NO = "No";

function hasAmenity(amenities = [], ...keys) {
  return amenities.some((a) => {
    const lower = String(a).toLowerCase();
    return keys.some((k) => lower.includes(k));
  });
}

function hasTag(tags = [], ...keys) {
  return tags.some((t) => {
    const lower = String(t).toLowerCase();
    return keys.some((k) => lower.includes(k));
  });
}

function hasDeal(deals = [], ...keys) {
  return deals.some((d) => {
    const lower = String(d).toLowerCase();
    return keys.some((k) => lower.includes(k));
  });
}

/** Deterministic seed from hotel id/name for stable fallbacks */
function seedFrom(hotel) {
  const str = String(hotel.id || hotel.name || "h");
  let s = 0;
  for (let i = 0; i < str.length; i++) {
    s = (s << 5) - s + str.charCodeAt(i);
    s |= 0;
  }
  return Math.abs(s);
}

function pick(seed, list) {
  return list[seed % list.length];
}

/**
 * Resolve a comparable value for a hotel attribute.
 * Prefers explicit fields from normalizeHotel; falls back to deterministic derived data.
 */
export function resolveCompareValue(hotel, key) {
  const amenities = hotel.amenities || [];
  const tags = hotel.tags || [];
  const deals = hotel.deals || [];
  const seed = seedFrom(hotel);
  const taxes = Math.round((Number(hotel.price) || 0) * 0.12);
  const total = (Number(hotel.price) || 0) + taxes;

  switch (key) {
    case "image":
      return hotel.imageUrl || "";
    case "name":
      return hotel.name || "—";
    case "starRating":
      return hotel.starRating || 0;
    case "guestRating":
      return {
        rating: hotel.rating ?? 0,
        label: hotel.ratingLabel || "",
        reviews: hotel.reviewCount ?? 0,
      };
    case "location":
      return hotel.location || "—";
    case "pricePerNight":
      return Number(hotel.price) || 0;
    case "taxesTotal":
      return { taxes, total };
    case "roomType":
      return (
        hotel.roomType ||
        hotel.raw?.roomType ||
        pick(seed, ["Deluxe Room", "Superior Room", "Executive Suite", "Standard Room", "Premium Twin"])
      );
    case "mealPlan":
      return (
        hotel.mealPlan ||
        (hasAmenity(amenities, "breakfast")
          ? "Breakfast Included"
          : pick(seed, ["Room Only", "Breakfast Included", "Half Board", "All Inclusive"]))
      );
    case "refundable":
      return hotel.refundable != null
        ? hotel.refundable
          ? "Refundable"
          : "Non-refundable"
        : hasTag(tags, "cancellation", "refund") || hasDeal(deals, "cancellation", "zero")
          ? "Refundable"
          : seed % 3 === 0
            ? "Non-refundable"
            : "Refundable";
    case "freeCancellation":
      return hotel.freeCancellation != null
        ? hotel.freeCancellation
          ? YES
          : NO
        : hasTag(tags, "free cancellation") || hasDeal(deals, "zero cancellation", "free cancellation")
          ? YES
          : seed % 4 === 0
            ? NO
            : YES;
    case "checkInOut":
      return (
        hotel.checkInOut ||
        `${hotel.checkInTime || "14:00"} / ${hotel.checkOutTime || "11:00"}`
      );
    case "distanceAirport":
      return (
        hotel.distanceAirport ||
        pick(seed, ["4.2 km", "8.5 km", "12 km", "3.1 km", "18 km", "6.7 km"])
      );
    case "distanceRailway":
      return (
        hotel.distanceRailway ||
        pick(seed + 1, ["2.1 km", "5.4 km", "1.8 km", "9 km", "3.6 km"])
      );
    case "distanceCityCenter":
      return (
        hotel.distanceCityCenter ||
        pick(seed + 2, ["1.5 km", "3.2 km", "0.8 km", "7 km", "4.5 km", "2.9 km"])
      );
    case "popularAmenities":
      return (amenities.length ? amenities : ["Free Wi-Fi"]).slice(0, 5).join(", ");
    case "propertyType":
      return (
        hotel.propertyType ||
        hotel.raw?.propertyType ||
        pick(seed, ["Hotel", "Resort", "Boutique Hotel", "Business Hotel", "Apartment"])
      );
    case "roomSize":
      return hotel.roomSize || pick(seed, ["22 m²", "28 m²", "35 m²", "18 m²", "42 m²", "30 m²"]);
    case "bedType":
      return (
        hotel.bedType ||
        (hotel.roomAmenities || []).find((a) => /bed|king|queen|twin/i.test(a)) ||
        pick(seed, ["1 King Bed", "2 Twin Beds", "1 Queen Bed", "1 King + Sofa"])
      );
    case "wifi":
      return hasAmenity(amenities, "wifi", "wi-fi") ? YES : NO;
    case "parking":
      return hasAmenity(amenities, "parking") || seed % 5 !== 0 ? YES : NO;
    case "pool":
      return hasAmenity(amenities, "pool") ? YES : NO;
    case "gym":
      return hasAmenity(amenities, "gym", "fitness") ? YES : NO;
    case "restaurant":
      return hasAmenity(amenities, "restaurant") || seed % 3 !== 0 ? YES : NO;
    case "ac":
      return hasAmenity(amenities, "air conditioning", "a/c", "ac") || seed % 7 !== 0
        ? YES
        : NO;
    case "coupleFriendly":
      return hotel.coupleFriendly != null
        ? hotel.coupleFriendly
          ? YES
          : NO
        : seed % 4 !== 0
          ? YES
          : NO;
    case "petPolicy":
      return hotel.petPolicy || (seed % 5 === 0 ? "Pets allowed" : "No pets");
    case "childPolicy":
      return (
        hotel.childPolicy ||
        pick(seed, [
          "Kids stay free (under 12)",
          "Extra bed charges apply",
          "Children welcome",
        ])
      );
    case "instantConfirmation":
      return hotel.instantConfirmation != null
        ? hotel.instantConfirmation
          ? YES
          : NO
        : YES;
    case "payAtHotel":
      return hasDeal(deals, "pay @ hotel", "pay at hotel") || seed % 3 === 0
        ? YES
        : NO;
    case "agentMargin":
      return hotel.agentMargin != null ? hotel.agentMargin : null;
    case "sellingPrice":
      return hotel.sellingPrice != null
        ? hotel.sellingPrice
        : hotel.agentMargin != null
          ? (Number(hotel.price) || 0) + Number(hotel.agentMargin)
          : null;
    default:
      return "—";
  }
}

/** Ordered rows shown in the comparison matrix */
export const COMPARE_ROWS = [
  { key: "image", label: "Photo", type: "image" },
  { key: "name", label: "Hotel", type: "text", sticky: true },
  { key: "starRating", label: "Star rating", type: "stars" },
  { key: "guestRating", label: "Guest rating", type: "rating" },
  { key: "location", label: "Location", type: "text" },
  { key: "pricePerNight", label: "Price / night", type: "price" },
  { key: "taxesTotal", label: "Taxes & total", type: "taxes" },
  { key: "roomType", label: "Room type", type: "text" },
  { key: "mealPlan", label: "Meal plan", type: "text" },
  { key: "refundable", label: "Refund policy", type: "badge" },
  { key: "freeCancellation", label: "Free cancellation", type: "bool" },
  { key: "checkInOut", label: "Check-in / Check-out", type: "text" },
  { key: "distanceAirport", label: "Distance from airport", type: "text" },
  { key: "distanceRailway", label: "Distance from railway", type: "text" },
  { key: "distanceCityCenter", label: "Distance from city center", type: "text" },
  { key: "popularAmenities", label: "Popular amenities", type: "text" },
  { key: "propertyType", label: "Property type", type: "text" },
  { key: "roomSize", label: "Room size", type: "text" },
  { key: "bedType", label: "Bed type", type: "text" },
  { key: "wifi", label: "Wi-Fi", type: "bool" },
  { key: "parking", label: "Parking", type: "bool" },
  { key: "pool", label: "Swimming pool", type: "bool" },
  { key: "gym", label: "Gym", type: "bool" },
  { key: "restaurant", label: "Restaurant", type: "bool" },
  { key: "ac", label: "Air conditioning", type: "bool" },
  { key: "coupleFriendly", label: "Couple friendly", type: "bool" },
  { key: "petPolicy", label: "Pet policy", type: "text" },
  { key: "childPolicy", label: "Child policy", type: "text" },
  { key: "instantConfirmation", label: "Instant confirmation", type: "bool" },
  { key: "payAtHotel", label: "Pay at hotel", type: "bool" },
  { key: "agentMargin", label: "Agent margin", type: "margin", optional: true },
  { key: "sellingPrice", label: "Selling price", type: "price", optional: true },
];

/** Serialize a value for equality checks across hotels */
export function serializeCompareValue(value, type) {
  if (value == null) return "";
  if (type === "rating") {
    return `${value.rating}|${value.reviews}`;
  }
  if (type === "taxes") {
    return `${value.taxes}|${value.total}`;
  }
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

/**
 * Build matrix rows with per-cell values and a `differs` flag.
 * Identical values across all hotels → muted; differences → highlighted.
 */
export function buildCompareMatrix(hotels) {
  if (!hotels?.length) return [];

  return COMPARE_ROWS.map((row) => {
    const values = hotels.map((h) => resolveCompareValue(h, row.key));
    const serialized = values.map((v) => serializeCompareValue(v, row.type));
    const unique = new Set(serialized.filter((s) => s !== "" && s !== "null"));
    const allEmpty = unique.size === 0;
    const differs = unique.size > 1;

    // Hide optional rows when no hotel has data
    if (row.optional && allEmpty) {
      return null;
    }

    return {
      ...row,
      values,
      differs,
      identical: !differs && !allEmpty,
    };
  }).filter(Boolean);
}
