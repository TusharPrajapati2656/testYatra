/**
 * hotelData.js
 * -----------------------------------------------------------------------
 * Static/mock hotel catalogue used to seed the landing page.
 * In production this shape should mirror GET /api/v1/hotels (see
 * HotelCard.propTypes for the contract). Replace this export with a
 * data-fetching hook (React Query) once the backend endpoint is live.
 */

export const AMENITY = {
  WIFI: "wifi",
  POOL: "pool",
  PARKING: "parking",
  BREAKFAST: "breakfast",
  AC: "ac",
  GYM: "gym",
  SPA: "spa",
  RESTAURANT: "restaurant",
};

export const hotelOptions = [
  {
    id: "the-oakwood-residency",
    name: "The Oakwood Residency",
    location: "Connaught Place, New Delhi",
    distanceFromCenter: 1.2,
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80",
    photoCount: 24,
    rating: 4.6,
    ratingLabel: "Excellent",
    reviewCount: 1284,
    pricePerNight: { amount: 6499, currency: "₹" },
    originalPricePerNight: { amount: 8200, currency: "₹" },
    amenities: [AMENITY.WIFI, AMENITY.POOL, AMENITY.BREAKFAST, AMENITY.AC],
    tags: ["Free cancellation", "Best seller"],
    roomsLeft: 3,
    isFeatured: true,
  },

  // 6 new demo hotel objects
  {
    id: "grand-hyatt-regency",
    name: "Grand Hyatt Regency",
    location: "Aerocity, New Delhi",
    distanceFromCenter: 12.5,
    image:
      "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=80",
    photoCount: 42,
    rating: 4.8,
    ratingLabel: "Exceptional",
    reviewCount: 2156,
    pricePerNight: { amount: 12499, currency: "₹" },
    originalPricePerNight: { amount: 14500, currency: "₹" },
    amenities: [
      AMENITY.WIFI,
      AMENITY.POOL,
      AMENITY.SPA,
      AMENITY.GYM,
      AMENITY.BREAKFAST,
    ],
    tags: ["Luxury", "Free cancellation"],
    roomsLeft: 2,
    isFeatured: true,
  },

  {
    id: "taj-mahal-palace",
    name: "Taj Mahal Palace",
    location: "Colaba, Mumbai",
    distanceFromCenter: 2.8,
    image:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80",
    photoCount: 68,
    rating: 4.9,
    ratingLabel: "Exceptional",
    reviewCount: 3421,
    pricePerNight: { amount: 18999, currency: "₹" },
    originalPricePerNight: { amount: 22500, currency: "₹" },
    amenities: [
      AMENITY.WIFI,
      AMENITY.POOL,
      AMENITY.SPA,
      AMENITY.RESTAURANT,
      AMENITY.BREAKFAST,
    ],
    tags: ["Heritage", "Best seller"],
    roomsLeft: 1,
    isFeatured: true,
  },

  {
    id: "leela-palace",
    name: "The Leela Palace",
    location: "Chanakyapuri, New Delhi",
    distanceFromCenter: 6.4,
    image:
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80",
    photoCount: 35,
    rating: 4.7,
    ratingLabel: "Excellent",
    reviewCount: 1876,
    pricePerNight: { amount: 15299, currency: "₹" },
    originalPricePerNight: { amount: 17800, currency: "₹" },
    amenities: [AMENITY.WIFI, AMENITY.POOL, AMENITY.SPA, AMENITY.GYM],
    tags: ["Luxury", "Free breakfast"],
    roomsLeft: 4,
    isFeatured: false,
  },

  {
    id: "itc-grand-chola",
    name: "ITC Grand Chola",
    location: "Guindy, Chennai",
    distanceFromCenter: 8.1,
    image:
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80",
    photoCount: 29,
    rating: 4.5,
    ratingLabel: "Excellent",
    reviewCount: 943,
    pricePerNight: { amount: 8999, currency: "₹" },
    originalPricePerNight: { amount: 10500, currency: "₹" },
    amenities: [
      AMENITY.WIFI,
      AMENITY.POOL,
      AMENITY.BREAKFAST,
      AMENITY.RESTAURANT,
    ],
    tags: ["Business", "Free cancellation"],
    roomsLeft: 7,
    isFeatured: false,
  },

  {
    id: "oberoi-udaivilas",
    name: "The Oberoi Udaivilas",
    location: "Udaipur, Rajasthan",
    distanceFromCenter: 3.2,
    image:
      "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=900&q=80",
    photoCount: 51,
    rating: 4.9,
    ratingLabel: "Exceptional",
    reviewCount: 1247,
    pricePerNight: { amount: 28999, currency: "₹" },
    originalPricePerNight: { amount: 32000, currency: "₹" },
    amenities: [
      AMENITY.WIFI,
      AMENITY.POOL,
      AMENITY.SPA,
      AMENITY.BREAKFAST,
      AMENITY.GYM,
    ],
    tags: ["Luxury", "Romantic"],
    roomsLeft: 2,
    isFeatured: true,
  },

  {
    id: "vivanta-by-taj",
    name: "Vivanta Bengaluru",
    location: "Whitefield, Bengaluru",
    distanceFromCenter: 14.7,
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80",
    photoCount: 31,
    rating: 4.4,
    ratingLabel: "Very Good",
    reviewCount: 672,
    pricePerNight: { amount: 7499, currency: "₹" },
    originalPricePerNight: { amount: 9200, currency: "₹" },
    amenities: [AMENITY.WIFI, AMENITY.POOL, AMENITY.GYM, AMENITY.BREAKFAST],
    tags: ["Modern", "Free cancellation"],
    roomsLeft: 5,
    isFeatured: false,
  },
  {
    id: "skyline-business-suites",
    name: "Skyline Business Suites",
    location: "Aerocity, New Delhi",
    distanceFromCenter: 11.5,
    image:
      "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=900&q=80",
    photoCount: 31,
    rating: 4.8,
    ratingLabel: "Exceptional",
    reviewCount: 2043,
    pricePerNight: { amount: 9899, currency: "₹" },
    originalPricePerNight: { amount: 11500, currency: "₹" },
    amenities: [
      AMENITY.WIFI,
      AMENITY.POOL,
      AMENITY.GYM,
      AMENITY.BREAKFAST,
      AMENITY.AC,
    ],
    tags: [],
    roomsLeft: 1,
    isFeatured: false,
  },
];
