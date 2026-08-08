export const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1455587734955-081b22074882?auto=format&fit=crop&w=1200&q=80",
];

export const NAV_TABS = [
  { id: "overview", label: "Overview" },
  { id: "dining", label: "Dining & Cafes" },
  { id: "rooms", label: "Rooms & Rates" },
  { id: "location", label: "Location" },
  { id: "rules", label: "Rules & Policies" },
  { id: "privacy-policies", label: "Privacy & Safety" },
  { id: "reviews", label: "Reviews" },
  { id: "similar", label: "Similar Stays" },
];

export const GUEST_OPTIONS = [
  { value: 1, label: "1 Adult Guest" },
  { value: 2, label: "2 Adult Guests" },
  { value: 3, label: "3 Adult Guests" },
  { value: 4, label: "4 Adult Guests" },
];

export const TAX_RATE = 0.12;

export const DEFAULT_NEARBY = [
  {
    icon: "bi-airplane",
    text: "International Airport — 12.4 km (30 mins drive)",
  },
  { icon: "bi-train-front", text: "Central Railway Station — 4.1 km" },
  { icon: "bi-building", text: "Financial & Business District — 1.2 km" },
  { icon: "bi-bag", text: "Premier Shopping Mall & Promenade — 800 meters" },
];

export function buildDefaultRooms(basePrice = 6499) {
  return [
    {
      id: "rm-deluxe-king",
      name: "Deluxe King Room with Ocean View",
      mealType: "Breakfast Included",
      price: basePrice,
      refundable: true,
      bedType: "1 King Size Bed",
      maxGuests: 2,
      size: "380 sq.ft",
      perks: [
        "Free High-Speed Wi-Fi",
        "Express Check-In",
        "Complimentary Welcome Drinks",
        "City & Sea View Balcony",
      ],
    },
    {
      id: "rm-exec-suite",
      name: "Executive Suite with Private Jacuzzi",
      mealType: "Breakfast & Dinner Included",
      price: Math.round(basePrice * 1.45),
      refundable: true,
      bedType: "1 Super King Bed + Living Area",
      maxGuests: 3,
      size: "580 sq.ft",
      perks: [
        "Executive Lounge Access",
        "Free Airport Pickup",
        "Private Jacuzzi",
        "Late Check-out until 2:00 PM",
      ],
    },
    {
      id: "rm-presidential",
      name: "Presidential Two-Bedroom Suite",
      mealType: "All Meals Included (Full Board)",
      price: Math.round(basePrice * 2.2),
      refundable: true,
      bedType: "2 King Beds + Dining Area",
      maxGuests: 4,
      size: "920 sq.ft",
      perks: [
        "Dedicated 24/7 Butler Service",
        "Free Spa Massage for 2",
        "Luxury Airport Transfer",
        "Private Terrace",
      ],
    },
  ];
}