export const cities = [
  {
    code: "DEL",
    city: "New Delhi",
    airport: "Indira Gandhi International Airport",
  },
  {
    code: "BOM",
    city: "Mumbai",
    airport: "Chhatrapati Shivaji Maharaj International Airport",
  },
  {
    code: "BLR",
    city: "Bengaluru",
    airport: "Kempegowda International Airport",
  },
  {
    code: "HYD",
    city: "Hyderabad",
    airport: "Rajiv Gandhi International Airport",
  },
  { code: "MAA", city: "Chennai", airport: "Chennai International Airport" },
  {
    code: "CCU",
    city: "Kolkata",
    airport: "Netaji Subhas Chandra Bose International Airport",
  },
  { code: "GOI", city: "Goa", airport: "Manohar International Airport" },
  { code: "DXB", city: "Dubai", airport: "Dubai International Airport" },
];

export const airlines = {
  IndiGo: { code: "6E", color: "#26378a" },
  "Air India": { code: "AI", color: "#d92d55" },
  "Akasa Air": { code: "QP", color: "#ef6c38" },
  SpiceJet: { code: "SG", color: "#d71920" },
};

export const flights = [
  {
    id: 1,
    airline: "IndiGo",
    no: "6E 6114",
    depart: "06:10",
    arrive: "08:20",
    duration: "2h 10m",
    stops: 0,
    price: 4899,
    tag: "Cheapest",
    depTerminal: "T2",
    arrTerminal: "T1",
    seats: 5,
  },
  {
    id: 2,
    airline: "Air India",
    no: "AI 2957",
    depart: "07:45",
    arrive: "09:55",
    duration: "2h 10m",
    stops: 0,
    price: 5340,
    tag: "Best value",
    depTerminal: "T3",
    arrTerminal: "T2",
    seats: 8,
  },
  {
    id: 3,
    airline: "Akasa Air",
    no: "QP 1411",
    depart: "09:20",
    arrive: "11:25",
    duration: "2h 05m",
    stops: 0,
    price: 5180,
    tag: "Fastest",
    depTerminal: "T2",
    arrTerminal: "T1",
    seats: 3,
  },
  {
    id: 4,
    airline: "IndiGo",
    no: "6E 2328",
    depart: "13:05",
    arrive: "15:25",
    duration: "2h 20m",
    stops: 0,
    price: 5799,
    tag: "Popular",
    depTerminal: "T1",
    arrTerminal: "T1",
    seats: 6,
  },
  {
    id: 5,
    airline: "SpiceJet",
    no: "SG 157",
    depart: "17:30",
    arrive: "20:25",
    duration: "2h 55m",
    stops: 1,
    price: 4560,
    tag: "Low fare",
    depTerminal: "T1",
    arrTerminal: "T1",
    seats: 4,
  },
  {
    id: 6,
    airline: "Air India",
    no: "AI 2423",
    depart: "20:10",
    arrive: "22:25",
    duration: "2h 15m",
    stops: 0,
    price: 6210,
    tag: "Free meal",
    depTerminal: "T3",
    arrTerminal: "T2",
    seats: 9,
  },
  {
    id: 7,
    airline: "IndiGo",
    no: "6E 418",
    depart: "11:35",
    arrive: "15:20",
    duration: "3h 45m",
    stops: 2,
    price: 4980,
    tag: "Smart saver",
    depTerminal: "T2",
    arrTerminal: "T1",
    seats: 7,
  },
  {
    id: 8,
    airline: "SpiceJet",
    no: "SG 305",
    depart: "22:15",
    arrive: "07:10",
    duration: "8h 55m",
    stops: 3,
    price: 4420,
    tag: "Multi stop",
    depTerminal: "T1",
    arrTerminal: "T1",
    seats: 11,
  },
];

export const fareOptions = [
  {
    id: "value",
    name: "Saver Fare",
    extra: 0,
    desc: "Travel light and save",
    perks: [
      "15 kg check-in baggage",
      "7 kg cabin baggage",
      "Cancellation from ₹3,499",
    ],
  },
  {
    id: "flex",
    name: "Flexi Plus",
    extra: 849,
    desc: "More freedom for changes",
    perks: [
      "20 kg check-in baggage",
      "Free standard seat",
      "Date change from ₹499",
    ],
    recommended: true,
  },
  {
    id: "comfort",
    name: "IndiGo UpFront",
    extra: 1599,
    desc: "A smoother journey",
    perks: [
      "25 kg check-in baggage",
      "Meal and preferred seat",
      "Cancellation from ₹999",
    ],
  },
];

// Real check-in baggage allowance, straight from TBO (fare.baggage, e.g.
// "15 KG" — set in FareDrawer.jsx from the live /flights/fares response)
// when a live fare was actually selected. The bundled mock fare tiers above
// (fareOptions) are the only case with no real field to read — they only
// ever show up when there's no live search context at all — so their
// known per-tier weight is used strictly as a fallback for those ids, never
// as a stand-in for a real fare's real allowance.
export const checkinBaggageLabel = (fare) => {
  if (fare?.baggage) return fare.baggage;
  const kg = fare?.id === "value" ? 15 : fare?.id === "flex" ? 20 : 25;
  return `${kg} KG`;
};

// Real cabin/hand baggage allowance (fare.cabinBaggage, e.g. "7 KG" — TBO's
// Segment.CabinBaggage, set in FareDrawer.jsx alongside baggage above).
// "7 KG" is the only fallback here (not a per-tier guess like check-in
// above) because that's the universal domestic-economy standard this app
// already assumed everywhere before real data existed for it.
export const cabinBaggageLabel = (fare) => fare?.cabinBaggage || "7 KG";

// search.cabin holds the cabin-class picker's own label (see CabinClass.jsx —
// bcbp.js also depends on that exact spelling for the boarding pass barcode,
// so it can't just be changed at the source). Both the search backend's
// CABIN_CLASS_CODE map (travel_backend/types/flight.ts) and the booking
// backend's mapCabinClass (travel_backend/types/booking.ts) only strip
// whitespace before matching, expecting "First" — "First Class" strips to
// "FirstClass", which isn't a key in either and silently falls back to
// Economy. Fix it only at the API boundary, not in the stored search state.
export const cabinClassParam = (cabin) => (cabin === "First Class" ? "First" : cabin);

export const fareServiceRows = [
  {
    icon: "bi-clock-history",
    label: "Cancellation",
    note: "From departure time",
    values: [
      "0h - 3h: Non Refundable|3h - 3d: INR 4,999|3d - 365d: INR 3,999",
      "0h - 3h: Non Refundable|3h - 24h: INR 3,499|24h - 365d: INR 2,499",
      "0h - 3h: Non Refundable|3h - 24h: INR 1,599|24h - 3d: INR 1,199|3d - 365d: INR 799",
    ],
  },
  {
    icon: "bi-calendar3",
    label: "Date Change",
    note: "From departure time",
    values: [
      "0h - 3h: Non Changeable|3h - 3d: INR 2,999|3d - 365d: INR 2,999",
      "0h - 3h: Non Changeable|3h - 3d: INR 999|3d - 365d: INR 299",
      "0h - 3h: Non Changeable|3h - 3d: INR 299|3d - 365d: Free Date Change",
    ],
  },
  {
    icon: "bi-grid-3x3-gap-fill",
    label: "Seat Selection",
    values: [
      "Standard: Chargeable|XL seats: Chargeable",
      "Standard: FREE|XL seats: Chargeable",
      "Standard: FREE|XL seats: FREE",
    ],
  },
  {
    icon: "bi-suitcase2-fill",
    label: "Checked Bag",
    values: ["15 Kgs", "20 Kgs", "25 Kgs"],
  },
  {
    icon: "bi-backpack2-fill",
    label: "Hand Bag",
    values: ["7 Kgs", "7 Kgs", "7 Kgs"],
  },
  {
    icon: "bi-cup-hot-fill",
    label: "Meal",
    values: ["Chargeable", "Complimentary", "Complimentary"],
  },
];

export const money = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

export const stopLabel = (stops) => {
  if (stops === 0) return "Non stop";
  if (stops === 1) return "1 stop";
  if (stops === 2) return "2 stops";
  return "Multi stop";
};

export const dateLabel = (
  value,
  options = { day: "2-digit", month: "short", year: "numeric" },
) => new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", options);

export const offsetDate = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const defaultSearch = {
  tripType: "oneway",
  from: "DEL",
  to: "BOM",
  departure: offsetDate(14),
  returnDate: offsetDate(20),
  segments: [
    { from: "DEL", to: "BOM", date: offsetDate(14) },
    { from: "BOM", to: "BLR", date: offsetDate(17) },
  ],
  adults: 1,
  cabin: "Economy",
};

const blankTraveller = (paxType) => ({
  paxType,
  title: "",
  gender: "",
  first: "",
  last: "",
  dateOfBirth: "",
  nationality: "",
  passportNo: "",
  passportExpiry: "",
});

// One traveller form per head — adults, then children, then infants, in the
// order TekTravels' Passengers array is sent in (see Payment.jsx). `existing`
// (if given) is matched back by paxType + position within that type, so
// resizing one count (e.g. adults 1 -> 2) doesn't wipe out already-typed
// data for the others.
export const buildTravellers = (search = defaultSearch, existing = []) => {
  const counts = {
    Adult: search.adults || 1,
    Child: search.children || 0,
    Infant: search.infants || 0,
  };

  return ["Adult", "Child", "Infant"].flatMap((paxType) => {
    const existingOfType = existing.filter((t) => t.paxType === paxType);
    return Array.from(
      { length: counts[paxType] },
      (_, i) => existingOfType[i] || blankTraveller(paxType),
    );
  });
};

// Infants travel on an adult's lap — they never get their own seat, so the
// seat picker (useSeatSelection) and the ticket's seat/boarding-pass info
// both need this same filtered+ordered list to keep passengerId numbering
// consistent between the two.
export const getSeatEligibleTravellers = (travellers = []) =>
  travellers.filter((t) => t.paxType !== "Infant");

// Search <-> URL query string — keeps the flight search shareable/bookmarkable
// (from=DEL&to=BOM&departure=...), the way MakeMyTrip/Yatra encode a search
// into the address bar instead of hiding it in in-memory state only.
export const searchToParams = (search) => {
  const params = new URLSearchParams();
  if (!search?.from || !search?.to || !search?.departure) return params;
  params.set("from", search.from);
  params.set("to", search.to);
  params.set("departure", search.departure);
  params.set("tripType", search.tripType || "oneway");
  if (search.tripType === "round" && search.returnDate) {
    params.set("returnDate", search.returnDate);
  }
  params.set("adults", String(search.adults || 1));
  if (search.children) params.set("children", String(search.children));
  if (search.infants) params.set("infants", String(search.infants));
  params.set("cabin", search.cabin || "Economy");
  if (search.fareType) params.set("fareType", search.fareType);
  return params;
};

export const paramsToSearch = (params) => {
  const from = params.get("from");
  const to = params.get("to");
  const departure = params.get("departure");
  if (!from || !to || !departure) return null;

  return {
    from,
    to,
    departure,
    tripType: params.get("tripType") || "oneway",
    returnDate: params.get("returnDate") || "",
    adults: Number(params.get("adults")) || 1,
    children: Number(params.get("children")) || 0,
    infants: Number(params.get("infants")) || 0,
    cabin: params.get("cabin") || "Economy",
    fareType: params.get("fareType") || undefined,
  };
};

const normalizeTripType = (tripType) => {
  if (tripType === "round-trip") return "round";
  if (tripType === "multi-city" || tripType === "multicity") return "multi";
  return tripType || "oneway";
};

export const getFlightSectors = (search = defaultSearch) => {
  const tripType = normalizeTripType(search.tripType);
  if (tripType === "multi") {
    const segments = search.segments?.length
      ? search.segments
      : [{ from: search.from, to: search.to, date: search.departure }];
    return segments.map((segment, index) => ({
      id: `sector-${index + 1}`,
      label: `Sector ${index + 1}`,
      from: segment.from || search.from,
      to: segment.to || search.to,
      date: segment.date || search.departure,
    }));
  }
  const sectors = [
    {
      id: "outbound",
      label: "Going",
      from: search.from,
      to: search.to,
      date: search.departure,
    },
  ];
  if (tripType === "round") {
    sectors.push({
      id: "return",
      label: "Return",
      from: search.to,
      to: search.from,
      date: search.returnDate,
    });
  }
  return sectors;
};

export const getTripMultiplier = (search = defaultSearch) =>
  getFlightSectors(search).length;

export const defaultHotelSearch = {
  city: "New Delhi",
  // Real hotel_cities.city_id for New Delhi — lets an unmodified default
  // search resolve against the live backend without picking a city first.
  cityId: "130443",
  cityName: "New Delhi",
  country: "India",
  checkIn: offsetDate(1),
  checkOut: offsetDate(2),
  rooms: 1,
  adults: 2,
  children: 0,
  priceRange: null,
  roomType: "All Rooms",
  groupDeals: false,
};

export const hotelList = [
  {
    id: 1,
    code: "htl_001",
    name: "Yatra Grand Palace",
    city: "New Delhi",
    area: "Aerocity",
    address: "Aerocity, New Delhi, Delhi NCR",
    rating: 4.6,
    reviewCount: 428,
    stars: 5,
    price: 5899,
    tag: "Best value",
    room: "Deluxe King Room",
    amenities: ["Breakfast", "Free Wi-Fi", "Airport transfer"],
    images: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200",
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?q=80&w=1200",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=1200",
    ],
    description:
      "A five-star retreat minutes from the airport, pairing marble-clad interiors with attentive service and skyline views over Aerocity.",
    policies: [
      "Check-in from 2:00 PM, check-out until 11:00 AM",
      "Free cancellation up to 48 hours before check-in",
      "No smoking inside rooms",
      "Airport transfer available on request",
    ],
    reviews: [
      { id: "r1", author: "Ananya R.", rating: 5, comment: "Impeccable service and a very comfortable bed. Would stay again." },
      { id: "r2", author: "Karan M.", rating: 4, comment: "Great location for early flights, breakfast spread was excellent." },
      { id: "r3", author: "Neha S.", rating: 5, comment: "Loved the room and the skyline view from the lounge." },
    ],
    rooms: [
      { id: "rm_001", name: "Deluxe King Room", capacity: 2, price: 5899, bedType: "King Bed", refundable: true, breakfastIncluded: true },
      { id: "rm_002", name: "Executive Suite", capacity: 3, price: 8499, bedType: "King Bed", refundable: true, breakfastIncluded: true },
      { id: "rm_003", name: "Twin City Room", capacity: 2, price: 5399, bedType: "Twin Beds", refundable: false, breakfastIncluded: false },
    ],
  },
  {
    id: 2,
    code: "htl_002",
    name: "Blue Fern Residency",
    city: "New Delhi",
    area: "Connaught Place",
    address: "Connaught Place, New Delhi, Delhi NCR",
    rating: 4.3,
    reviewCount: 265,
    stars: 4,
    price: 4299,
    tag: "Popular",
    room: "Premium City Room",
    amenities: ["Free Wi-Fi", "Late checkout", "Restaurant"],
    images: [
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?q=80&w=1200",
      "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?q=80&w=1200",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=1200",
    ],
    description:
      "A smart city stay in the heart of Connaught Place, close to shopping, dining and the metro, with bright, modern rooms.",
    policies: [
      "Check-in from 12:00 PM, check-out until 10:00 AM",
      "Free cancellation up to 24 hours before check-in",
      "Late checkout available on request",
    ],
    reviews: [
      { id: "r1", author: "Farhan I.", rating: 4, comment: "Central location, easy walk to everything in CP." },
      { id: "r2", author: "Sana R.", rating: 4, comment: "Clean rooms and helpful front desk staff." },
    ],
    rooms: [
      { id: "rm_004", name: "Premium City Room", capacity: 2, price: 4299, bedType: "Queen Bed", refundable: true, breakfastIncluded: false },
      { id: "rm_005", name: "Family Room", capacity: 4, price: 6299, bedType: "Two Doubles", refundable: true, breakfastIncluded: true },
    ],
  },
  {
    id: 3,
    code: "htl_003",
    name: "Harbour View Suites",
    city: "Mumbai",
    area: "Colaba",
    address: "Colaba Causeway, Mumbai, Maharashtra",
    rating: 4.5,
    reviewCount: 391,
    stars: 5,
    price: 7499,
    tag: "Sea view",
    room: "Executive Suite",
    amenities: ["Breakfast", "Pool", "Sea view"],
    images: [
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=1200",
      "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?q=80&w=1200",
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?q=80&w=1200",
    ],
    description:
      "Waterfront suites overlooking the Gateway of India, with a rooftop pool and easy access to Colaba's cafes and galleries.",
    policies: [
      "Check-in from 2:00 PM, check-out until 11:00 AM",
      "Free cancellation up to 72 hours before check-in",
      "Pets not allowed",
    ],
    reviews: [
      { id: "r1", author: "Meera K.", rating: 5, comment: "The sea view from the suite was unbeatable. Breakfast was excellent too." },
      { id: "r2", author: "Arjun S.", rating: 4, comment: "Great location, rooms are a little compact but very charming." },
      { id: "r3", author: "Priya D.", rating: 5, comment: "Best stay in Mumbai so far, will return." },
    ],
    rooms: [
      { id: "rm_006", name: "Executive Suite", capacity: 3, price: 7499, bedType: "King Bed", refundable: true, breakfastIncluded: true },
      { id: "rm_007", name: "Sea View Deluxe", capacity: 2, price: 8999, bedType: "Queen Bed", refundable: true, breakfastIncluded: true },
    ],
  },
  {
    id: 4,
    code: "htl_004",
    name: "Palm Grove Resort",
    city: "Goa",
    area: "Calangute",
    address: "Calangute Beach Road, Goa",
    rating: 4.4,
    reviewCount: 512,
    stars: 4,
    price: 5199,
    tag: "Beach stay",
    room: "Garden Balcony Room",
    amenities: ["Pool", "Breakfast", "Beach access"],
    images: [
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?q=80&w=1200",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=1200",
      "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?q=80&w=1200",
    ],
    description:
      "Steps from the sand, with a palm-shaded pool and easy access to Calangute's beach shacks and sunset views.",
    policies: [
      "Check-in from 12:00 PM, check-out until 10:00 AM",
      "Non-refundable rates on select rooms",
      "Pet friendly on request",
    ],
    reviews: [
      { id: "r1", author: "Rohan D.", rating: 4, comment: "Loved the pool. Beach is a two minute walk from the resort." },
      { id: "r2", author: "Isha V.", rating: 5, comment: "Great value for the location, staff arranged a scooter for us." },
    ],
    rooms: [
      { id: "rm_008", name: "Garden Balcony Room", capacity: 2, price: 5199, bedType: "Queen Bed", refundable: true, breakfastIncluded: true },
      { id: "rm_009", name: "Poolside Cabana", capacity: 4, price: 7899, bedType: "Two Doubles", refundable: false, breakfastIncluded: true },
    ],
  },
  {
    id: 5,
    code: "htl_005",
    name: "Aravali Heritage Haveli",
    city: "Jaipur",
    area: "C Scheme",
    address: "C Scheme, Jaipur, Rajasthan",
    rating: 4.7,
    reviewCount: 312,
    stars: 5,
    price: 6399,
    tag: "Heritage",
    room: "Royal Courtyard Room",
    amenities: ["Breakfast", "Guided tour", "Free Wi-Fi"],
    images: [
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=1200",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=1200",
    ],
    description:
      "A restored haveli turned boutique stay, blending hand-painted frescoes with quiet, modern comfort in the heart of the Pink City.",
    policies: [
      "Check-in from 2:00 PM, check-out until 11:00 AM",
      "Free cancellation up to 48 hours before check-in",
      "No smoking inside rooms",
      "Pets not allowed",
    ],
    reviews: [
      { id: "r1", author: "Meera K.", rating: 5, comment: "Stunning courtyard and warm staff, breakfast was excellent." },
      { id: "r2", author: "Arjun S.", rating: 4, comment: "Great location, rooms are a little compact but very charming." },
      { id: "r3", author: "Priya D.", rating: 5, comment: "Best stay in Jaipur so far, will return." },
    ],
    rooms: [
      { id: "rm_010", name: "Royal Courtyard Room", capacity: 2, price: 6399, bedType: "Queen Bed", refundable: true, breakfastIncluded: true },
      { id: "rm_011", name: "Heritage Suite", capacity: 3, price: 9899, bedType: "King Bed", refundable: true, breakfastIncluded: true },
    ],
  },
  {
    id: 6,
    code: "htl_006",
    name: "Mountain Mist Retreat",
    city: "Manali",
    area: "Old Manali",
    address: "Old Manali, Himachal Pradesh",
    rating: 4.2,
    reviewCount: 189,
    stars: 4,
    price: 3699,
    tag: "Mountain view",
    room: "Valley View Room",
    amenities: ["Bonfire", "Breakfast", "Parking"],
    images: [
      "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?q=80&w=1200",
      "https://images.unsplash.com/photo-1521401830884-6c03c1c87ebb?q=80&w=1200",
      "https://images.unsplash.com/photo-1518733057094-95b53143d2a7?q=80&w=1200",
    ],
    description:
      "A timber lodge overlooking the Beas river, with wood-fired heating, mountain views and a farm-to-table kitchen.",
    policies: [
      "Check-in from 1:00 PM, check-out until 11:00 AM",
      "Free cancellation up to 72 hours before check-in",
      "Bonfire available on request (seasonal)",
    ],
    reviews: [
      { id: "r1", author: "Devika N.", rating: 5, comment: "Views from the room were unreal, food was homely and warm." },
      { id: "r2", author: "Ritvik P.", rating: 5, comment: "Quiet, cosy, and the staff go out of their way to help." },
      { id: "r3", author: "Om T.", rating: 4, comment: "Slightly out of town but worth the walk for the views." },
    ],
    rooms: [
      { id: "rm_012", name: "Valley View Room", capacity: 2, price: 3699, bedType: "Queen Bed", refundable: true, breakfastIncluded: true },
      { id: "rm_013", name: "Loft Cabin", capacity: 4, price: 5799, bedType: "Queen + Bunk", refundable: true, breakfastIncluded: true },
    ],
  },
];

export const getHotelByCode = (code) =>
  hotelList.find((hotel) => hotel.code === code);


export const FLIGHT_STEPS = [
  "Traveller details",
  "Seat selection",
  "Payment",
  "Confirmation",
];

export const HOTEL_STEPS = ["Guest details", "Review", "Payment", "Confirmation"];
