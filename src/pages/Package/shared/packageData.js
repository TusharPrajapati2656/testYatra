export const defaultSearch = {
  packageType: "Domestic",
  destination: "Goa, India",
  departureCity: "Delhi",
  dates: "Aug 2026",
  duration: "3N / 4D",
  travellers: "2 Adults",
};

export const featuredPackages = [
  {
    id: "goa-beach-escape",
    title: "Goa Beach Escape",
    meta: "4N / 5D · Flights + 4★ Hotel",
    price: "₹18,499",
    badge: "Best Seller",
    image: "https://picsum.photos/seed/goa/600/400",
  },
  {
    id: "bali-honeymoon",
    title: "Bali Honeymoon Special",
    meta: "6N / 7D · Flights + Villa",
    price: "₹64,999",
    badge: "International",
    image: "https://picsum.photos/seed/bali/600/400",
  },
  {
    id: "manali-snow",
    title: "Manali Snow Adventure",
    meta: "5N / 6D · Coach + 3★ Hotel",
    price: "₹13,299",
    badge: "Family Favourite",
    image: "https://picsum.photos/seed/manali/600/400",
  },
];

export const hotelListData = [
  {
    id: "sea-pearl-resort",
    name: "Sea Pearl Resort",
    location: "Calangute, North Goa",
    stars: 4,
    rating: 4.6,
    reviews: 412,
    pricePerNight: 8500,
    image: "https://picsum.photos/seed/hotel1/500/340",
    amenities: ["WiFi", "Pool", "Breakfast", "AC", "Sea View"],
    badge: "Recommended",
  },
  {
    id: "ocean-breeze-suites",
    name: "Ocean Breeze Suites",
    location: "Candolim, North Goa",
    stars: 5,
    rating: 4.8,
    reviews: 288,
    pricePerNight: 14500,
    image: "https://picsum.photos/seed/hotel2/500/340",
    amenities: ["WiFi", "Pool", "Spa", "Breakfast", "AC", "Sea View", "Gym"],
    badge: "Luxury Pick",
  },
  {
    id: "palm-grove-inn",
    name: "Palm Grove Inn",
    location: "Baga, North Goa",
    stars: 3,
    rating: 4.1,
    reviews: 176,
    pricePerNight: 4200,
    image: "https://picsum.photos/seed/hotel3/500/340",
    amenities: ["WiFi", "AC", "Breakfast"],
  },
  {
    id: "fern-beach-resort",
    name: "The Fern Beach Resort",
    location: "Anjuna, North Goa",
    stars: 4,
    rating: 4.5,
    reviews: 231,
    pricePerNight: 9800,
    image: "https://picsum.photos/seed/hotel4/500/340",
    amenities: ["WiFi", "Pool", "Breakfast", "AC"],
  },
  {
    id: "sunset-bay-villas",
    name: "Sunset Bay Villas",
    location: "Vagator, North Goa",
    stars: 5,
    rating: 4.9,
    reviews: 154,
    pricePerNight: 16800,
    image: "https://picsum.photos/seed/hotel5/500/340",
    amenities: ["WiFi", "Pool", "Spa", "Breakfast", "AC", "Sea View", "Private Pool"],
    badge: "Best Rated",
  },
  {
    id: "coconut-grove-cottages",
    name: "Coconut Grove Cottages",
    location: "Morjim, North Goa",
    stars: 3,
    rating: 4.0,
    reviews: 98,
    pricePerNight: 3600,
    image: "https://picsum.photos/seed/hotel6/500/340",
    amenities: ["WiFi", "AC", "Breakfast"],
    badge: "Budget Friendly",
  },
];

export const defaultCustomize = {
  hotel: "Sea Pearl Resort",
  room: "Deluxe Sea View",
  activities: { parasail: true, dudhsagar: false, cruise: false },
  transfers: { transfer: true, pickup: true },
  insurance: false,
  mealUpgrade: false,
  extraNights: 0,
};

export const defaultTraveller = {
  fullName: "",
  dob: "",
  gender: "Female",
  idType: "Aadhaar",
  idNumber: "",
};

export const defaultContact = { countryCode: "+91", mobile: "", email: "" };
export const defaultGst = { company: "", gstin: "" };
export const defaultEmergencyContact = { name: "", relation: "", countryCode: "+91", phone: "" };

export const addonItems = [
  { key: "insurance", icon: "bi-shield-check", title: "Travel Insurance", desc: "Medical, trip delay & baggage cover for 2 travellers.", price: "₹499" },
  { key: "visa", icon: "bi-passport", title: "Visa Assistance", desc: "Not required — domestic trip.", price: "N/A", disabled: true },
  { key: "lounge", icon: "bi-cup-hot", title: "Airport Lounge Access", desc: "Relax before departure at DEL airport.", price: "₹899 /person" },
  { key: "cab", icon: "bi-car-front", title: "Cab Upgrade", desc: "Upgrade transfers to a premium sedan.", price: "₹1,200" },
  { key: "baggage", icon: "bi-suitcase2", title: "Extra Baggage", desc: "+10kg check-in baggage, per person.", price: "₹650" },
  { key: "adventure", icon: "bi-water", title: "Adventure Activities", desc: "Scuba diving session at Grande Island.", price: "₹2,200", defaultOn: true },
  { key: "decoration", icon: "bi-flower1", title: "Honeymoon Decoration", desc: "Room decor with flowers & cake on arrival.", price: "₹1,999" },
  { key: "candlelight", icon: "bi-brightness-low", title: "Candle Light Dinner", desc: "Private beachside dinner for two.", price: "₹3,499" },
  { key: "cruise", icon: "bi-water", title: "Cruise Experience", desc: "Evening river cruise with live music.", price: "₹1,499" },
  { key: "sim", icon: "bi-sim", title: "Local SIM Card", desc: "Prepaid data SIM, delivered to hotel.", price: "₹399" },
];

export const paymentMethods = [
  { key: "upi", label: "UPI", icon: "bi-phone" },
  { key: "credit", label: "Credit Card", icon: "bi-credit-card" },
  { key: "debit", label: "Debit Card", icon: "bi-credit-card-2-front" },
  { key: "netbanking", label: "Net Banking", icon: "bi-bank" },
  { key: "wallet", label: "Wallet", icon: "bi-wallet2" },
  { key: "emi", label: "EMI", icon: "bi-calendar3" },
  { key: "giftcard", label: "Gift Card", icon: "bi-gift" },
];

export const PACKAGE_STEPS = ["Select", "Customize", "Review & Pay", "Confirmed"];
