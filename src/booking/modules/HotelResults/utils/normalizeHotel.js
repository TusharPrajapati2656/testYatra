/**
 * Normalizes hotel location into a clean, non-redundant string.
 * Deduplicates repeated city/state/area tokens and ensures idempotency.
 */
export function normalizeLocation(raw, searchCity = "") {
  let locationStr = "";
  let explicitCity = "";

  if (typeof raw === "string") {
    locationStr = raw;
  } else if (raw && typeof raw === "object") {
    explicitCity = (raw.city || raw.cityName || "").trim();
    locationStr = raw.location || raw.address || raw.area || "";
  }

  // If no location text exists at all, construct default using available city
  if (!locationStr || !locationStr.trim()) {
    const defaultCity = explicitCity || searchCity || "Mumbai";
    const locationsList = [
      "Airport Zone",
      "City Center",
      "Beachfront / Marine Drive",
      "Business District",
      "Suburbs",
    ];
    const seedStr = String(
      (typeof raw === "object" && (raw?.id || raw?.code || raw?.name)) || "hotel"
    );
    let seed = 0;
    for (let i = 0; i < seedStr.length; i++) {
      seed = (seed << 5) - seed + seedStr.charCodeAt(i);
      seed |= 0;
    }
    const locCategory = locationsList[Math.abs(seed) % locationsList.length];
    locationStr = `${locCategory}, ${defaultCity}`;
  }

  // Split by comma and clean whitespace
  const rawSegments = locationStr
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const uniqueSegments = [];
  const seenLower = new Set();

  for (const seg of rawSegments) {
    const lower = seg.toLowerCase();

    // Skip exact duplicate segments
    if (seenLower.has(lower)) continue;

    // Check if segment is redundant (e.g. "Delhi" when "New Delhi" is present)
    let isRedundant = false;
    for (const existing of Array.from(seenLower)) {
      if (existing === lower) {
        isRedundant = true;
        break;
      }
      if (
        existing.includes(lower) &&
        (existing.startsWith(lower) ||
          existing.endsWith(lower) ||
          existing.includes(` ${lower}`))
      ) {
        isRedundant = true;
        break;
      }
      if (
        lower.includes(existing) &&
        (lower.startsWith(existing) ||
          lower.endsWith(existing) ||
          lower.includes(` ${existing}`))
      ) {
        const idx = uniqueSegments.findIndex((s) => s.toLowerCase() === existing);
        if (idx !== -1) {
          uniqueSegments[idx] = seg;
          seenLower.delete(existing);
          seenLower.add(lower);
        }
        isRedundant = true;
        break;
      }
    }

    if (!isRedundant) {
      seenLower.add(lower);
      uniqueSegments.push(seg);
    }
  }

  // If no city component was included in uniqueSegments, add explicitCity if available
  if (explicitCity) {
    const explicitLower = explicitCity.toLowerCase();
    const hasExplicitCity = Array.from(seenLower).some(
      (s) => s.includes(explicitLower) || explicitLower.includes(s)
    );
    if (!hasExplicitCity) {
      uniqueSegments.push(explicitCity);
    }
  }

  return uniqueSegments.join(", ");
}

/**
 * Normalize hotel object from API or static mock data sources.
 * Deterministic fallbacks keep filter/sort behaviour stable across re-renders.
 */
export function normalizeHotel(raw, searchCity = "Mumbai") {
  const price =
    Number(raw.price) ||
    Number(raw.pricePerNight?.amount) ||
    Number(raw.rooms?.[0]?.price) ||
    5499;

  const originalPrice =
    Number(raw.originalPrice) ||
    Number(raw.originalPricePerNight?.amount) ||
    Math.round(price * 1.22);

  const discountPercent =
    originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 18;

  const rating = Number(raw.rating) || 4.2;

  let ratingLabel = raw.ratingLabel;
  if (!ratingLabel) {
    if (rating >= 4.5) ratingLabel = "Exceptional";
    else if (rating >= 4.0) ratingLabel = "Very Good";
    else if (rating >= 3.5) ratingLabel = "Good";
    else ratingLabel = "Average";
  }

  const starRating =
    Number(raw.stars) || Number(raw.starRating) || (rating >= 4.5 ? 5 : 4);

  const seedStr = String(raw.id || raw.code || raw.name || "hotel");
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed << 5) - seed + seedStr.charCodeAt(i);
    seed |= 0;
  }
  const getSeedIdx = (max) => Math.abs(seed) % max;

  const canonicalAmenitiesMap = {
    wifi: "Free Wi-Fi",
    "free wi-fi": "Free Wi-Fi",
    "free wifi": "Free Wi-Fi",
    breakfast: "Breakfast Included",
    "breakfast included": "Breakfast Included",
    pool: "Swimming Pool",
    "swimming pool": "Swimming Pool",
    gym: "Gym / Fitness Center",
    fitness: "Gym / Fitness Center",
    spa: "Spa & Wellness",
    restaurant: "Restaurant",
    ac: "Air Conditioning",
  };

  let rawAmenitiesList = (raw.amenities || []).filter(Boolean).map((a) => {
    if (typeof a === "string") return a;
    if (typeof a === "object") {
      return a.label || a.name || "Amenity";
    }
    return "Amenity";
  });

  const mappedAmenities = new Set();
  rawAmenitiesList.forEach((item) => {
    const lower = item.toLowerCase();
    let matched = false;
    for (const [key, val] of Object.entries(canonicalAmenitiesMap)) {
      if (lower.includes(key)) {
        mappedAmenities.add(val);
        matched = true;
      }
    }
    if (!matched) {
      mappedAmenities.add(item);
    }
  });

  mappedAmenities.add("Free Wi-Fi");
  mappedAmenities.add("Breakfast Included");
  if (getSeedIdx(2) === 0) mappedAmenities.add("Swimming Pool");
  if (getSeedIdx(3) === 0) mappedAmenities.add("Gym / Fitness Center");

  const defaultViews = ["City View", "Sea View", "Pool View", "Garden View"];
  const roomViews =
    Array.isArray(raw.roomViews) && raw.roomViews.length > 0
      ? raw.roomViews
      : [
          defaultViews[getSeedIdx(defaultViews.length)],
          defaultViews[
            (getSeedIdx(defaultViews.length) + 1) % defaultViews.length
          ],
        ];

  const defaultRoomAmenities = [
    "King Bed",
    "Balcony",
    "Jacuzzi",
    "Bathtub",
    "Mini Bar",
  ];
  const roomAmenities =
    Array.isArray(raw.roomAmenities) && raw.roomAmenities.length > 0
      ? raw.roomAmenities
      : [
          defaultRoomAmenities[getSeedIdx(defaultRoomAmenities.length)],
          defaultRoomAmenities[
            (getSeedIdx(defaultRoomAmenities.length) + 1) %
              defaultRoomAmenities.length
          ],
        ];

  const chainsList = [
    "Taj Hotels",
    "Marriott",
    "Hyatt",
    "Radisson",
    "Lemon Tree",
    "Independent / Boutique",
  ];
  const chain = raw.chain || chainsList[getSeedIdx(chainsList.length)];

  const dealsList = [
    "Free Breakfast Deal",
    "Member Discount 15%",
    "Pay @ Hotel Available",
    "Zero Cancellation Fee",
  ];

  const deals = Array.isArray(raw?.deals)
    ? raw.deals.filter(Boolean)
    : [dealsList[getSeedIdx(dealsList.length)]];

  const flexOptions = ["24-Hour Check-In", "Early Check-In", "Late Check-Out"];
  const flexCheckIn = Array.isArray(raw.flexCheckIn)
    ? raw.flexCheckIn
    : [flexOptions[getSeedIdx(flexOptions.length)]];

  const rawTags = Array.isArray(raw?.tags)
    ? raw.tags.filter(Boolean)
    : raw?.tag
      ? [raw.tag]
      : [];
  const tags =
    rawTags.length > 0
      ? rawTags
      : ["Free Cancellation", "YatraB2B Preferred"];

  const defaultGalleries = [
    [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1200&q=80",
    ],
  ];

  const upgradeHttps = (url) =>
    typeof url === "string" ? url.replace(/^http:\/\//i, "https://") : url;

  const images = (
    Array.isArray(raw.images) && raw.images.length > 0
      ? raw.images
      : defaultGalleries[getSeedIdx(defaultGalleries.length)]
  ).map(upgradeHttps);

  const rawImgUrl =
    raw.imageUrl ||
    raw.image ||
    (Array.isArray(images) && images[0]) ||
    defaultGalleries[0][0];

  const imageUrl = upgradeHttps(rawImgUrl);

  const location = normalizeLocation(raw, searchCity);

  return {
    id: raw.id || raw.code || `htl-${Math.random().toString(36).substr(2, 9)}`,
    name: raw.name || "Luxury Stay Hotel",
    location,
    rating,
    ratingLabel,
    starRating,
    price,
    originalPrice,
    discountPercent,
    amenities: Array.from(mappedAmenities),
    roomViews,
    roomAmenities,
    chain,
    deals,
    flexCheckIn,
    tags,
    imageUrl,
    images,
    photoCount: raw.photoCount || getSeedIdx(30) + 15,
    reviewCount: raw.reviewCount || getSeedIdx(1500) + 200,
    raw,
  };
}

