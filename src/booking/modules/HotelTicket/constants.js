export const FALLBACK_HOTEL = {
  name: "The Grand Palace Hotel & Resort",
  address: "123 Marina Bay Sands Drive, Central District",
  city: "Mumbai",
  area: "Bandra West",
  starRating: 5,
  contactNumber: "+91 22 6789 0000",
  email: "reservations@grandpalace.com",
  images: [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
  ],
};

export const FALLBACK_ROOM = {
  name: "Executive Deluxe Suite - King Bed",
  mealType: "Complimentary Breakfast Included",
  bedType: "1 King Bed",
};

export const FALLBACK_GUEST = {
  title: "Mr",
  first: "Rahul",
  last: "Sharma",
};

export const FALLBACK_CONTACT = {
  phone: "9876543210",
  email: "rahul.sharma@example.com",
  countryCode: "+91",
};

export const DEFAULT_CHECK_IN = "2026-08-01";
export const DEFAULT_CHECK_OUT = "2026-08-02";
export const DEFAULT_TOTAL = 12450;

export const AMENITY_GROUPS = [
  { category: "Common Area", items: ["Reception"] },
  { category: "Business Center", items: ["Conference Room"] },
  {
    category: "General Services",
    items: [
      "Concierge",
      "Multilingual Staff",
      "Luggage Assistance",
      "Doctor on Call",
    ],
  },
  {
    category: "Basic Facilities",
    items: [
      "Power Backup",
      "Elevator/Lift",
      "Housekeeping",
      "Newspaper",
      "Air Conditioning",
      "Wi-Fi",
    ],
  },
  {
    category: "Safety & Security",
    items: ["CCTV", "Security Alarms", "Security Guard"],
  },
];

export const IMPORTANT_INFO = [
  {
    title: "ID Proof",
    points: [
      "Passport, Aadhaar, Driving Licence or Govt. ID accepted",
      "Local IDs not allowed",
    ],
  },
  {
    title: "Guest Profile",
    points: [
      "Unmarried couples allowed",
      "All-male groups allowed at the property",
    ],
  },
  {
    title: "Pets",
    points: ["Pets are not allowed", "No pets live on the property"],
  },
];

export const COMPANY = {
  name: "YatraB2B Private Limited",
  address: "Sultanpur, New Delhi",
  email: "support@yatrab2b.com",
  phone: "+91 99580 000514",
  phoneDisplay: "+91 99580 000514",
  logoPath: "/assets/images/yatrab2b-logo.png",
};

export const CHECKOUT_STORAGE_KEY = "hotel_guest_checkout";