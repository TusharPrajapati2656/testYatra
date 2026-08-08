export const FALLBACK_HOTEL = {
  name: "The Grand Palace Hotel & Resort",
  address: "123 Marina Bay Sands Drive, Central District",
  city: "Mumbai",
  area: "Bandra West",
  starRating: 5,
  contactNumber: "+91 22 6789 0000",
  email: "reservations@grandpalace.com",
  emergencyContact: "+91 22 6789 0099",
  images: [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
  ],
  policies: [
    "Check-in from 2:00 PM · Check-out until 11:00 AM",
    "Early check-in / late check-out subject to availability",
  ],
  cancellationPolicy:
    "Free cancellation until 24 hours before check-in. Thereafter 100% of the first night will be charged.",
  allowLocalIds: false,
};

export const FALLBACK_ROOM = {
  name: "Executive Deluxe Suite - King Bed",
  mealType: "Complimentary Breakfast Included",
  bedType: "1 King Bed",
  size: "42 sq.m",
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

export const FALLBACK_PRICING = {
  baseFare: 9800,
  taxes: 1764,
  discount: 0,
  agentMargin: 886,
  netFare: 10678,
  grandTotal: 12450,
  nights: 1,
  rooms: 1,
};

export const FALLBACK_GST = {
  gstin: "07AABCY1234D1Z5",
  legalName: "YatraB2B Private Limited",
  state: "Delhi",
  stateCode: "07",
  hsn: "996311",
  cgstRate: 9,
  sgstRate: 9,
  igstRate: 0,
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
  website: "https://www.yatrab2b.com",
  gstin: "07AABCY1234D1Z5",
};

export const TERMS = [
  "This voucher is non-transferable and valid only for the named guest(s) and dates mentioned.",
  "Present a government-issued photo ID along with this voucher / confirmation at check-in.",
  "Room allocation is subject to hotel availability at the time of check-in.",
  "Any additional services (laundry, minibar, spa, etc.) are payable directly at the hotel.",
  "YatraB2B acts as a facilitator. The hotel is solely responsible for services rendered on property.",
  "Cancellation and amendment charges apply as per the policy stated on this document.",
  "In case of no-show, the full booking amount is non-refundable unless otherwise stated.",
  "For support, contact the 24×7 trade desk using the numbers printed on this voucher.",
];

export const CHECKOUT_STORAGE_KEY = "hotel_guest_checkout";
export const VOUCHER_STORAGE_KEY = "hotel_voucher_docs";
