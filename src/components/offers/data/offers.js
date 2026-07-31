import aeroWing from "../../../assets/images/aeroWing.webp";
import car from "../../../assets/images/car.webp";
import hotel from "../../../assets/images/hotel.webp";
import smallJet from "../../../assets/images/smallJet.webp";
import worldMap from "../../../assets/images/worldMap.webp";
import seaWave from "../../../assets/images/seaWave.webp";


export const OFFERS_DATA = [
  {
    id: "off-001",
    category: "flights",
    brandLogo: "✈️",
    bannerImage: aeroWing,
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
    bannerImage: smallJet,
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
    bannerImage: hotel,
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
    bannerImage: seaWave,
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
    bannerImage: car,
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
    bannerImage: worldMap,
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