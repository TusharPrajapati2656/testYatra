/**
 * Static offers data for premium flight/travel landing page.
 * Inspired by MakeMyTrip, Goibibo, and EaseMyTrip.
 */
export const OFFERS_DATA = [
  {
    id: "off-001",
    category: "flights",
    brandLogo: "✈️",
    bannerImage: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=400&q=80",
    title: "International Flight Bonanza",
    description: "Get flat 12% off on premium international flight bookings this weekend.",
    couponCode: "INTFLYPREM",
    validity: "Valid till 31st Dec 2026",
    badge: "12% OFF",
    bookUrl: "#flights",
    detailsUrl: "#details"
  },
  {
    id: "off-002",
    category: "flights",
    brandLogo: "⚡",
    bannerImage: "https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=400&q=80",
    title: "Domestic Monsoons Sale",
    description: "Save up to $40 on major domestic airline sectors. No minimum booking.",
    couponCode: "FLYMONSOON",
    validity: "Valid till 15th Aug 2026",
    badge: "LTD OFFER",
    bookUrl: "#flights",
    detailsUrl: "#details"
  },
  {
    id: "off-003",
    category: "hotels",
    brandLogo: "🏨",
    bannerImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80",
    title: "Luxury Resorts Getaway",
    description: "Book 2 nights and get the 3rd night absolutely free at partner resorts.",
    couponCode: "STAY3PAY2",
    validity: "Valid till 30th Sep 2026",
    badge: "BUY 2 GET 1",
    bookUrl: "#hotels",
    detailsUrl: "#details"
  },
  {
    id: "off-004",
    category: "holidays",
    brandLogo: "🌴",
    bannerImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80",
    title: "Maldives Exotic Escape",
    description: "All-inclusive premium packages with free speedboat transfers & meals.",
    couponCode: "MALDIVESVIP",
    validity: "Valid till 31st Oct 2026",
    badge: "PREMIUM PACK",
    bookUrl: "#holidays",
    detailsUrl: "#details"
  },
  {
    id: "off-005",
    category: "cabs",
    brandLogo: "🚕",
    bannerImage: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=400&q=80",
    title: "Intercity Cab Comforts",
    description: "Get flat 15% cashback on your first outstation luxury sedan booking.",
    couponCode: "LUXURYCAB",
    validity: "Valid till 10th Nov 2026",
    badge: "15% CASHBACK",
    bookUrl: "#cabs",
    detailsUrl: "#details"
  },
  {
    id: "off-006",
    category: "visa",
    brandLogo: "🛂",
    bannerImage: "https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?auto=format&fit=crop&w=400&q=80",
    title: "Hassle-Free Dubai Visa",
    description: "Get your tourist visa processed in under 24 hours at guaranteed lowest rates.",
    couponCode: "DXBVISA",
    validity: "Valid till 15th Dec 2026",
    badge: "24HR PROCESS",
    bookUrl: "#visa",
    detailsUrl: "#details"
  }
];

export const CATEGORIES = [
  { id: "all", label: "All Offers" },
  { id: "flights", label: "Flights" },
  { id: "hotels", label: "Hotels" },
  { id: "holidays", label: "Holidays" },
  { id: "cabs", label: "Cabs" },
  { id: "visa", label: "Visa" }
];