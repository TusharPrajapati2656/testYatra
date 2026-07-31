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
      : ["Free Cancellation", "MakeMyTrip Preferred"];

  const imageUrl =
    raw.imageUrl ||
    raw.image ||
    (Array.isArray(raw.images) && raw.images[0]) ||
    `https://images.unsplash.com/photo-${
      [1566073771259, 1564501049412, 1542314831, 1551882547, 1578683010236][
        getSeedIdx(5)
      ]
    }?auto=format&fit=crop&w=1200&q=80`;

  const locationsList = [
    "Airport Zone",
    "City Center",
    "Beachfront / Marine Drive",
    "Business District",
    "Suburbs",
  ];
  const locCategory = locationsList[getSeedIdx(locationsList.length)];

  let location = raw.location || raw.address || raw.area;
  if (!location) {
    location = `${locCategory}, ${searchCity}`;
  } else if (!location.toLowerCase().includes(searchCity.toLowerCase())) {
    location = `${location}, ${searchCity}`;
  }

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
    photoCount: raw.photoCount || getSeedIdx(30) + 15,
    reviewCount: raw.reviewCount || getSeedIdx(1500) + 200,
    raw,
  };
}
