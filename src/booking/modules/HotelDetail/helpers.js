import { FALLBACK_IMAGES, buildDefaultRooms } from "./constants";
import { normalizeLocation } from "../HotelResults/utils/normalizeHotel";

export function getCachedHotel(hotelCode) {
  try {
    const cached = sessionStorage.getItem(`hotel-result:${hotelCode}`);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
}

export function calculateNights(inDate, outDate) {
  if (!inDate || !outDate) return 1;
  const diff =
    new Date(`${outDate}T00:00:00`) - new Date(`${inDate}T00:00:00`);
  const n = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return n > 0 ? n : 1;
}

export function formatDateLabel(isoDate) {
  if (!isoDate) return "Select Date";
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function hydratePropertyData(primary = {}, fallback = {}, code, city) {
  const resolvedCity =
    primary.cityName ||
    primary.city ||
    primary.locationCity ||
    fallback?.city ||
    city ||
    "Mumbai";

  const basePrice =
    Number(
      primary.price || primary.basePrice || primary.minPrice || fallback?.price,
    ) || 6499;

  const name =
    primary.name ||
    primary.hotelName ||
    primary.title ||
    fallback?.name ||
    "The Grand Palatial Resort & Spa";

  const rawAddress =
    primary.address ||
    primary.location ||
    primary.fullAddress ||
    fallback?.address ||
    fallback?.location ||
    `124 Beachfront Avenue, Near Marine Drive, ${resolvedCity}`;

  const cleanAddress = normalizeLocation(rawAddress, resolvedCity);

  // Normalize Images Array from string URLs or objects { url, src }
  const rawImages =
    primary.images || primary.photos || primary.gallery || primary.pictures;
  let normalizedImages = [];
  if (Array.isArray(rawImages) && rawImages.length > 0) {
    normalizedImages = rawImages
      .map((img) => (typeof img === "string" ? img : img.url || img.src || img.path))
      .filter(Boolean);
  }
  if (normalizedImages.length === 0 && fallback?.imageUrl) {
    normalizedImages = [fallback.imageUrl, ...FALLBACK_IMAGES.slice(1)];
  }
  if (normalizedImages.length === 0) {
    normalizedImages = FALLBACK_IMAGES;
  }

  // Normalize Amenities
  const rawAmenities =
    primary.amenities ||
    primary.keyAmenities ||
    primary.facilities ||
    fallback?.amenities;
  let normalizedAmenities = [];
  if (Array.isArray(rawAmenities) && rawAmenities.length > 0) {
    normalizedAmenities = rawAmenities
      .map((a) => (typeof a === "string" ? a : a.name || a.title))
      .filter(Boolean);
  } else {
    normalizedAmenities = [
      "Free High-Speed Wi-Fi (500 Mbps)",
      "Infinity Rooftop Swimming Pool",
      "24/7 Health & Fitness Center",
      "Full-Service Spa & Sauna",
      "Multi-Cuisine Buffet Restaurant",
      "Complimentary Airport Shuttle",
      "24-Hour Room Service & Concierge",
      "Valet Parking & EV Charging Station",
    ];
  }

  // Normalize In-House Dining & Cafes
  const rawDining =
    primary.dining ||
    primary.restaurants ||
    primary.cafes ||
    primary.diningOutlets;
  let normalizedDining = [];
  if (Array.isArray(rawDining) && rawDining.length > 0) {
    normalizedDining = rawDining.map((item, idx) => ({
      name: item.name || item.title || `Restaurant ${idx + 1}`,
      cuisine: item.cuisine || item.type || "Multi-Cuisine & Fine Dining",
      timing: item.timing || item.hours || "07:00 AM - 11:30 PM",
      description: item.description || "",
      image: item.image || item.photo || null,
    }));
  } else {
    normalizedDining = [
      {
        name: "Saffron Bay Fine Dine",
        cuisine: "Authentic Indian & Contemporary Asian",
        timing: "07:00 AM - 11:30 PM",
      },
      {
        name: "The Sky Deck Lounge",
        cuisine: "Craft Cocktails & Mediterranean Tapas",
        timing: "04:00 PM - 01:30 AM",
      },
      {
        name: "Artisan Bakery & Cafe",
        cuisine: "Gourmet Coffees, Pastries & Light Snacks",
        timing: "24 Hours Open",
      },
    ];
  }

  // Normalize Rooms
  const rawRooms = primary.rooms || primary.roomTypes || primary.availableRooms;
  let normalizedRooms = [];
  if (Array.isArray(rawRooms) && rawRooms.length > 0) {
    normalizedRooms = rawRooms.map((rm, idx) => ({
      id: rm.id || rm.roomCode || `rm-${idx}`,
      name: rm.name || rm.title || rm.roomType || "Deluxe Room",
      mealType:
        rm.mealType ||
        (rm.breakfastIncluded ? "Breakfast Included" : "Room Only"),
      price: Number(rm.price || rm.rate || rm.basePrice) || basePrice,
      refundable: rm.refundable !== undefined ? Boolean(rm.refundable) : true,
      breakfastIncluded:
        rm.breakfastIncluded !== undefined
          ? Boolean(rm.breakfastIncluded)
          : Boolean(rm.mealType?.toLowerCase().includes("breakfast")),
      bedType: rm.bedType || rm.bedConfig || "1 King Size Bed",
      maxGuests: Number(rm.maxGuests || rm.capacity) || 2,
      size: rm.size || rm.roomSize || "380 sq.ft",
      perks: Array.isArray(rm.perks)
        ? rm.perks
        : Array.isArray(rm.amenities)
          ? rm.amenities
          : ["Free Wi-Fi", "Air Conditioning", "TV"],
      image: rm.image || rm.photo || null,
    }));
  } else {
    normalizedRooms = buildDefaultRooms(basePrice);
  }

  // Normalize Privacy & Safety Policies
  const rawPrivacy =
    primary.privacyPolicies || primary.hotelPolicies || primary.securityPolicies;

  return {
    id: primary.id || primary.hotelCode || code,
    code: primary.hotelCode || code,
    name,
    city: resolvedCity,
    address: cleanAddress,
    location: cleanAddress,
    stars:
      Number.parseInt(
        primary.starRating || primary.stars || fallback?.stars,
        10,
      ) || 5,
    rating:
      Number(primary.rating || primary.averageRating || fallback?.rating) || 4.7,
    reviewCount:
      Number(
        primary.reviewCount || primary.totalReviews || fallback?.reviewCount,
      ) || 1280,
    price: basePrice,
    images: normalizedImages,
    description:
      primary.description ||
      primary.overview ||
      `Welcome to ${name}, where luxury meets coastal tranquility. Located in the heart of ${resolvedCity}, our 5-star resort features state-of-the-art wellness centers, fine dining, infinity rooftop pools, and premium suites for leisure and business travelers.`,
    amenities: normalizedAmenities,
    highlights:
      primary.highlights ||
      primary.keyFeatures || [
        {
          title: "Temperature-Controlled Infinity Pool",
          description:
            "Overlooking the city skyline and coastline with a pool deck bar.",
          image:
            "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=600&q=80",
        },
        {
          title: "Michelin Star Dining",
          description:
            "Curated global gastronomy by renowned master chefs.",
          image:
            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
        },
        {
          title: "Holistic Wellness Spa",
          description:
            "Ayurvedic treatments, steam baths, and aromatherapy.",
          image:
            "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80",
        },
      ],
    activities:
      primary.activities ||
      primary.nearbyAttractions || [
        {
          title: "Guided Sunrise Yoga",
          description: "Daily beachside yoga by certified instructors.",
          distance: "On-site",
          image:
            "https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=600&q=80",
        },
        {
          title: "Heritage City Walking Tour",
          description: "Historic monuments, spice markets, and galleries.",
          distance: "1.5 km",
          image:
            "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=600&q=80",
        },
        {
          title: "Private Sunset Yacht Cruise",
          description: "Catamaran sailing with refreshments and live music.",
          distance: "3.0 km",
          image:
            "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80",
        },
      ],
    dining: normalizedDining,
    guestPhotos:
      primary.guestPhotos ||
      primary.userPhotos ||
      normalizedImages.slice(0, 4),
    policies:
      primary.policies ||
      primary.rules || [
        "Standard Check-in: 2:00 PM | Check-out: 11:00 AM",
        "Couples welcome with valid government-issued photo ID.",
        "Accepted IDs: Aadhaar, Passport, Driving Licence, Voter ID (PAN not accepted).",
        "Children up to 6 years stay free using existing bedding.",
        "Pets are not allowed on property premises.",
      ],
    privacyPolicies: rawPrivacy || {},
    petFriendly:
      primary.petFriendly !== undefined
        ? Boolean(primary.petFriendly)
        : false,
    allowLocalIds:
      primary.allowLocalIds !== undefined
        ? Boolean(primary.allowLocalIds)
        : true,
    reviewCategories:
      primary.reviewCategories ||
      primary.ratingBreakdown || {
        cleanliness: 4.9,
        location: 4.8,
        service: 4.7,
        valueForMoney: 4.5,
      },
    reviews:
      primary.reviews ||
      primary.guestReviews || [
        {
          id: 1,
          author: "Rajesh K. Sharma",
          rating: 5.0,
          date: "July 2026",
          comment:
            "Exceptional luxury experience! Seamless check-in and a mesmerizing rooftop pool.",
        },
        {
          id: 2,
          author: "Sneha Mukherjee",
          rating: 4.8,
          date: "June 2026",
          comment:
            "Massive breakfast buffet, top-notch housekeeping, and very courteous staff.",
        },
        {
          id: 3,
          author: "David Miller",
          rating: 4.6,
          date: "May 2026",
          comment:
            "Great for business trips. Fast Wi-Fi, quiet rooms, prompt room service.",
        },
      ],
    rooms: normalizedRooms,
  };
}