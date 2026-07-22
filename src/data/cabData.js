/**
 * cabData.js
 * -----------------------------------------------------------------------
 * Static/mock cab catalogue used to seed the landing page.
 * In production this shape should mirror the API response from
 * GET /api/v1/cabs (see CabCard.propTypes for the contract).
 * Replace this file's export with a data-fetching hook (React Query)
 * once the backend endpoint is available.
 */

export const CAB_AVAILABILITY = {
  AVAILABLE: "available",
  LIMITED: "limited",
  UNAVAILABLE: "unavailable",
};

export const cabOptions = [
  {
    id: "sedan-premium",
    name: "Premium Sedan",
    image:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
    category: "Sedan",
    seats: 4,
    luggage: 2,
    ac: true,
    rating: 4.8,
    etaMinutes: 4,
    distanceKm: 12.4,
    fare: { amount: 349, currency: "₹" },
    pickup: "Sector 21, Faridabad",
    drop: "IGI Airport, T3",
    availability: CAB_AVAILABILITY.AVAILABLE,
  },
  {
    id: "cruiser-luxury",
    name: "Luxury Cruiser",
    image:
      "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80",
    category: "Luxury",
    seats: 4,
    luggage: 3,
    ac: true,
    rating: 5.0,
    etaMinutes: 9,
    distanceKm: 24.5,
    fare: { amount: 849, currency: "₹" },
    pickup: "Salt Lake, Kolkata",
    drop: "Netaji Subhash Chandra Bose Airport, CCU",
    availability: CAB_AVAILABILITY.AVAILABLE,
  },
  {
    id: "ev-green",
    name: "Eco-Friendly EV",
    image:
      "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=800&q=80",
    category: "EV",
    seats: 4,
    luggage: 2,
    ac: true,
    rating: 4.7,
    etaMinutes: 5,
    distanceKm: 11.1,
    fare: { amount: 299, currency: "₹" },
    pickup: "Gachibowli, Hyderabad",
    drop: "Hi-Tech City, Hyderabad",
    availability: CAB_AVAILABILITY.AVAILABLE,
  },
  {
    id: "hatchback-economy",
    name: "Swift Economy",
    image:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80",
    category: "Hatchback",
    seats: 4,
    luggage: 1,
    ac: true,
    rating: 4.5,
    etaMinutes: 3,
    distanceKm: 10.2,
    fare: { amount: 249, currency: "₹" },
    pickup: "Sector 21, Faridabad",
    drop: "IGI Airport, T3",
    availability: CAB_AVAILABILITY.AVAILABLE,
  },

  {
    id: "sedan-executive",
    name: "Executive Sedan",
    image:
      "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=800&q=80",
    category: "Sedan",
    seats: 4,
    luggage: 3,
    ac: true,
    rating: 4.9,
    etaMinutes: 5,
    distanceKm: 13.5,
    fare: { amount: 399, currency: "₹" },
    pickup: "Sector 21, Faridabad",
    drop: "IGI Airport, T3",
    availability: CAB_AVAILABILITY.AVAILABLE,
  },

  {
    id: "suv-premium",
    name: "Premium SUV",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    category: "SUV",
    seats: 7,
    luggage: 5,
    ac: true,
    rating: 4.6,
    etaMinutes: 7,
    distanceKm: 18.9,
    fare: { amount: 599, currency: "₹" },
    pickup: "Sector 21, Faridabad",
    drop: "IGI Airport, T3",
    availability: CAB_AVAILABILITY.AVAILABLE,
  },
  {
    id: "suv-xl",
    name: "SUV XL",
    image:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
    category: "SUV",
    seats: 6,
    luggage: 4,
    ac: true,
    rating: 4.6,
    etaMinutes: 7,
    distanceKm: 12.4,
    fare: { amount: 549, currency: "₹" },
    pickup: "Sector 21, Faridabad",
    drop: "IGI Airport, T3",
    availability: CAB_AVAILABILITY.LIMITED,
  },
  {
    id: "hatchback-mini",
    name: "Mini Hatchback",
    image:
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=800&q=80",
    category: "Hatchback",
    seats: 4,
    luggage: 1,
    ac: false,
    rating: 4.3,
    etaMinutes: 3,
    distanceKm: 12.4,
    fare: { amount: 219, currency: "₹" },
    pickup: "Sector 21, Faridabad",
    drop: "IGI Airport, T3",
    availability: CAB_AVAILABILITY.AVAILABLE,
  },
];
