export const FALLBACK_CAB = {
  category: "Sedan",
  model: "Maruti Suzuki Dzire or Similar",
  seats: 4,
  ac: true,
  luggage: "2 Medium Bags",
  numberPlate: "DL 01 AB 1234",
  startOtp: "7284",
  image: null,
};

export const FALLBACK_DRIVER = {
  name: "Rajesh Kumar",
  phone: "+91 99887 76655",
  rating: "4.8",
  trips: "1,240",
};

export const FALLBACK_TRIP = {
  type: "Outstation One-Way",
  pickupDate: "30 Jul 2026",
  pickupTime: "06:00 AM",
  from: "Indira Gandhi International Airport, Terminal 3, New Delhi",
  to: "Agra, Uttar Pradesh",
  distance: "~233 KM",
  duration: "~3 hrs 30 min",
};

export const FALLBACK_RIDER = {
  name: "John Doe",
  phone: "+91 98765 43210",
  email: "john.doe@email.com",
};

export const FALLBACK_FARE = {
  baseFare: 2450,
  gst: 123,
  toll: 180,
  driverAllowance: 250,
  discount: 0,
  total: 3003,
  paid: 3003,
  balanceDue: 0,
  paymentMode: "Online (UPI)",
};

export const DEFAULT_TOTAL = 3003;

export const CAB_INCLUSIONS = [
  "Base fare up to distance limit included",
  "GST (5%) included",
  "1 driver night halt allowance included",
  "Toll & state parking charges (one-way) included",
];

export const CAB_EXCLUSIONS = [
  "Extra KM beyond booked route @ ₹14/km",
  "Return toll & state permits (if applicable)",
  "Passenger meals & personal expenses",
];

export const CAB_IMPORTANT_INFO = [
  {
    title: "Driver & Pickup",
    points: [
      "Driver waiting time is free for the first 30 minutes.",
      "Share your Start OTP with driver only after inspecting cab.",
      "Carry a valid Govt. photo ID for verification.",
    ],
  },
  {
    title: "Luggage & AC",
    points: [
      "Max luggage: 2 medium bags per passenger.",
      "Air conditioning remains on throughout the journey.",
      "No smoking or drinking permitted inside the cab.",
    ],
  },
  {
    title: "Cancellation Policy",
    points: [
      "Free cancellation up to 24 hours before pickup.",
      "50% charge for cancellations within 24 to 2 hours.",
      "No refund for cancellations within 2 hours of pickup.",
    ],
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

export const CHECKOUT_STORAGE_KEY = "cab_rider_checkout";

// Backwards compatibility aliases
export const FALLBACK_HOTEL = {
  name: FALLBACK_CAB.model,
  address: FALLBACK_TRIP.from,
  city: FALLBACK_TRIP.to,
  contactNumber: FALLBACK_DRIVER.phone,
  email: FALLBACK_RIDER.email,
};
export const FALLBACK_ROOM = { name: FALLBACK_CAB.category, mealType: "AC Cab" };
export const FALLBACK_GUEST = { title: "Mr", first: FALLBACK_RIDER.name, last: "" };
export const FALLBACK_CONTACT = { phone: FALLBACK_RIDER.phone, email: FALLBACK_RIDER.email };
export const DEFAULT_CHECK_IN = FALLBACK_TRIP.pickupDate;
export const DEFAULT_CHECK_OUT = FALLBACK_TRIP.pickupDate;
export const AMENITY_GROUPS = CAB_INCLUSIONS.map((inc) => ({ category: "Inclusion", items: [inc] }));
export const IMPORTANT_INFO = CAB_IMPORTANT_INFO;