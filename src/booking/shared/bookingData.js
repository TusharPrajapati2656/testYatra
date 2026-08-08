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
  departure: offsetDate(0),
  returnDate: offsetDate(6),
  segments: [
    { from: "DEL", to: "BOM", date: offsetDate(0) },
    { from: "BOM", to: "BLR", date: offsetDate(3) },
  ],
  adults: 1,
  cabin: "Economy",
};

// Search <-> URL query string — keeps the flight search shareable/bookmarkable
// (from=DEL&to=BOM&departure=...), the way YatraB2B/Yatra encode a search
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
  country: "India",
  checkIn: offsetDate(0),
  checkOut: offsetDate(1),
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
      {
        id: "r1",
        author: "Ananya R.",
        rating: 5,
        comment:
          "Impeccable service and a very comfortable bed. Would stay again.",
      },
      {
        id: "r2",
        author: "Karan M.",
        rating: 4,
        comment:
          "Great location for early flights, breakfast spread was excellent.",
      },
      {
        id: "r3",
        author: "Neha S.",
        rating: 5,
        comment: "Loved the room and the skyline view from the lounge.",
      },
    ],
    rooms: [
      {
        id: "rm_001",
        name: "Deluxe King Room",
        capacity: 2,
        price: 5899,
        bedType: "1 King Bed",
        size: "380 sq.ft",
        perks: ["Free Wi-Fi", "City View Balcony", "Welcome Drink"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_002",
        name: "Executive Suite with Jacuzzi",
        capacity: 3,
        price: 8499,
        bedType: "1 Super King Bed",
        size: "580 sq.ft",
        perks: ["Jacuzzi", "Airport Pickup", "Lounge Access"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_003",
        name: "Twin City Room",
        capacity: 2,
        price: 5399,
        bedType: "2 Twin Beds",
        size: "320 sq.ft",
        perks: ["Work Desk", "Tea / Coffee Maker"],
        refundable: false,
        breakfastIncluded: false,
      },
      {
        id: "rm_003b",
        name: "Premium Skyline View Room",
        capacity: 2,
        price: 6899,
        bedType: "1 King Bed",
        size: "430 sq.ft",
        perks: ["Skyline View", "Mini Bar", "Nespresso"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_003c",
        name: "Club Luxury Suite",
        capacity: 3,
        price: 9999,
        bedType: "1 King Bed",
        size: "620 sq.ft",
        perks: ["Evening Cocktails", "High Tea", "Express Check-in"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_003d",
        name: "Presidential Penthouse Suite",
        capacity: 4,
        price: 15999,
        bedType: "2 King Beds",
        size: "1,050 sq.ft",
        perks: ["24/7 Butler", "Private Plunge Pool", "Mercedes Transfer"],
        refundable: true,
        breakfastIncluded: true,
      },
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
      {
        id: "r1",
        author: "Farhan I.",
        rating: 4,
        comment: "Central location, easy walk to everything in CP.",
      },
      {
        id: "r2",
        author: "Sana R.",
        rating: 4,
        comment: "Clean rooms and helpful front desk staff.",
      },
    ],
    rooms: [
      {
        id: "rm_004",
        name: "Standard Queen Room",
        capacity: 2,
        price: 3899,
        bedType: "Queen Bed",
        size: "290 sq.ft",
        perks: ["Free Wi-Fi", "Work Desk"],
        refundable: false,
        breakfastIncluded: false,
      },
      {
        id: "rm_004b",
        name: "Premium City Room",
        capacity: 2,
        price: 4299,
        bedType: "Queen Bed",
        size: "340 sq.ft",
        perks: ["City View", "Free Wi-Fi", "Welcome Tea"],
        refundable: true,
        breakfastIncluded: false,
      },
      {
        id: "rm_004c",
        name: "Deluxe Room with Breakfast",
        capacity: 2,
        price: 4899,
        bedType: "King Bed",
        size: "370 sq.ft",
        perks: ["Breakfast Included", "Free Wi-Fi"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_005",
        name: "Family Two-Bedroom Suite",
        capacity: 4,
        price: 6299,
        bedType: "Two Double Beds",
        size: "580 sq.ft",
        perks: ["2 Bedrooms", "Breakfast Included", "Smart TV"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_005b",
        name: "Junior Suite with Living Area",
        capacity: 3,
        price: 7499,
        bedType: "1 King Bed + Sofa",
        size: "480 sq.ft",
        perks: ["Sofa Bed", "Breakfast Included", "Free Airport Drop"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_005c",
        name: "Executive Plaza Suite",
        capacity: 4,
        price: 8999,
        bedType: "1 Super King Bed",
        size: "650 sq.ft",
        perks: ["Plaza View", "Late Checkout", "Lounge Access"],
        refundable: true,
        breakfastIncluded: true,
      },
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
      {
        id: "r1",
        author: "Meera K.",
        rating: 5,
        comment:
          "The sea view from the suite was unbeatable. Breakfast was excellent too.",
      },
      {
        id: "r2",
        author: "Arjun S.",
        rating: 4,
        comment:
          "Great location, rooms are a little compact but very charming.",
      },
      {
        id: "r3",
        author: "Priya D.",
        rating: 5,
        comment: "Best stay in Mumbai so far, will return.",
      },
    ],
    rooms: [
      {
        id: "rm_006a",
        name: "Superior City View Room",
        capacity: 2,
        price: 6799,
        bedType: "Queen Bed",
        size: "320 sq.ft",
        perks: ["City View", "Free Wi-Fi"],
        refundable: false,
        breakfastIncluded: false,
      },
      {
        id: "rm_006",
        name: "Executive Suite",
        capacity: 3,
        price: 7499,
        bedType: "King Bed",
        size: "480 sq.ft",
        perks: ["Harbour View", "Breakfast Included", "Free Airport Shuttle"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_007",
        name: "Sea View Deluxe Room",
        capacity: 2,
        price: 8999,
        bedType: "Queen Bed",
        size: "420 sq.ft",
        perks: ["Panoramic Sea View", "Breakfast Included", "Balcony"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_007b",
        name: "Gateway Ocean Suite",
        capacity: 3,
        price: 11499,
        bedType: "1 Super King Bed",
        size: "620 sq.ft",
        perks: ["Ocean Balcony", "Jacuzzi Bathtub", "Executive Lounge"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_007c",
        name: "Royal Penthouse Two-Bedroom",
        capacity: 4,
        price: 16999,
        bedType: "2 King Beds",
        size: "900 sq.ft",
        perks: ["Rooftop Pool Access", "Full Board Meals", "Private Chef"],
        refundable: true,
        breakfastIncluded: true,
      },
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
      {
        id: "r1",
        author: "Rohan D.",
        rating: 4,
        comment: "Loved the pool. Beach is a two minute walk from the resort.",
      },
      {
        id: "r2",
        author: "Isha V.",
        rating: 5,
        comment:
          "Great value for the location, staff arranged a scooter for us.",
      },
    ],
    rooms: [
      {
        id: "rm_008a",
        name: "Standard Resort Room",
        capacity: 2,
        price: 4499,
        bedType: "Double Bed",
        size: "300 sq.ft",
        perks: ["Free Wi-Fi", "Pool Access"],
        refundable: false,
        breakfastIncluded: false,
      },
      {
        id: "rm_008",
        name: "Garden Balcony Room",
        capacity: 2,
        price: 5199,
        bedType: "Queen Bed",
        size: "360 sq.ft",
        perks: ["Garden Balcony", "Breakfast Included", "Beach Shuttle"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_008c",
        name: "Deluxe Pool View Cottage",
        capacity: 3,
        price: 6499,
        bedType: "King Bed",
        size: "420 sq.ft",
        perks: ["Pool View", "Veranda", "Breakfast Included"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_009",
        name: "Poolside Luxury Cabana",
        capacity: 4,
        price: 7899,
        bedType: "Two Double Beds",
        size: "520 sq.ft",
        perks: ["Private Deck", "Cocktail Voucher", "Breakfast Included"],
        refundable: false,
        breakfastIncluded: true,
      },
      {
        id: "rm_009b",
        name: "Beachfront Villa with Pool",
        capacity: 4,
        price: 11999,
        bedType: "2 King Beds",
        size: "780 sq.ft",
        perks: ["Private Plunge Pool", "Direct Beach Trail", "All Meals"],
        refundable: true,
        breakfastIncluded: true,
      },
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
      {
        id: "r1",
        author: "Meera K.",
        rating: 5,
        comment: "Stunning courtyard and warm staff, breakfast was excellent.",
      },
      {
        id: "r2",
        author: "Arjun S.",
        rating: 4,
        comment:
          "Great location, rooms are a little compact but very charming.",
      },
      {
        id: "r3",
        author: "Priya D.",
        rating: 5,
        comment: "Best stay in Jaipur so far, will return.",
      },
    ],
    rooms: [
      {
        id: "rm_010a",
        name: "Heritage Standard Room",
        capacity: 2,
        price: 5499,
        bedType: "Queen Bed",
        size: "310 sq.ft",
        perks: ["Free Wi-Fi", "Traditional Decor"],
        refundable: false,
        breakfastIncluded: false,
      },
      {
        id: "rm_010",
        name: "Royal Courtyard Room",
        capacity: 2,
        price: 6399,
        bedType: "Queen Bed",
        size: "380 sq.ft",
        perks: ["Courtyard View", "Breakfast Included", "Guided Walk"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_010c",
        name: "Jharokha Deluxe Suite",
        capacity: 2,
        price: 7899,
        bedType: "Four Poster King Bed",
        size: "450 sq.ft",
        perks: ["Jharokha Window", "Breakfast Included", "High Tea"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_011",
        name: "Maharaja Heritage Suite",
        capacity: 3,
        price: 9899,
        bedType: "King Bed",
        size: "620 sq.ft",
        perks: ["Hand-Painted Frescoes", "Royal Thali Dinner", "Butler"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_011b",
        name: "Royal Palace Family Suite",
        capacity: 4,
        price: 13999,
        bedType: "2 Four Poster Beds",
        size: "850 sq.ft",
        perks: ["Private Balcony", "Cultural Show Ticket", "Full Board"],
        refundable: true,
        breakfastIncluded: true,
      },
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
      {
        id: "r1",
        author: "Devika N.",
        rating: 5,
        comment: "Views from the room were unreal, food was homely and warm.",
      },
      {
        id: "r2",
        author: "Ritvik P.",
        rating: 5,
        comment: "Quiet, cosy, and the staff go out of their way to help.",
      },
      {
        id: "r3",
        author: "Om T.",
        rating: 4,
        comment: "Slightly out of town but worth the walk for the views.",
      },
    ],
    rooms: [
      {
        id: "rm_012a",
        name: "Standard Pine Room",
        capacity: 2,
        price: 2999,
        bedType: "Double Bed",
        size: "280 sq.ft",
        perks: ["Free Wi-Fi", "Mountain View"],
        refundable: false,
        breakfastIncluded: false,
      },
      {
        id: "rm_012",
        name: "Valley View Room",
        capacity: 2,
        price: 3699,
        bedType: "Queen Bed",
        size: "350 sq.ft",
        perks: ["Valley Balcony", "Breakfast Included", "Bonfire Access"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_012c",
        name: "Cedar Wood Deluxe Cabin",
        capacity: 2,
        price: 4599,
        bedType: "King Bed",
        size: "400 sq.ft",
        perks: ["Wood Fireplace", "Breakfast Included", "Private Patio"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_013",
        name: "Loft Family Cabin",
        capacity: 4,
        price: 5799,
        bedType: "Queen + Bunk Beds",
        size: "520 sq.ft",
        perks: ["Duplex Loft", "Breakfast Included", "Games Room"],
        refundable: true,
        breakfastIncluded: true,
      },
      {
        id: "rm_013b",
        name: "Himalayan Presidential Chalet",
        capacity: 4,
        price: 8999,
        bedType: "2 King Beds",
        size: "750 sq.ft",
        perks: [
          "360 Degree Snow Peaks View",
          "All Meals",
          "Stargazing Telescope",
        ],
        refundable: true,
        breakfastIncluded: true,
      },
    ],
  },
];

export const getHotelByCode = (code) =>
  hotelList.find((hotel) => hotel.code === code);

export const formatDobDisplay = (value) => {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${day}-${month}-${year}`;
};

export const parseDobDisplay = (value) => {
  const cleaned = value.replace(/[^\d]/g, "").slice(0, 8);
  if (cleaned.length !== 8) return null;
  const day = cleaned.slice(0, 2);
  const month = cleaned.slice(2, 4);
  const year = cleaned.slice(4, 8);
  const candidate = `${year}-${month}-${day}`;
  const date = new Date(`${candidate}T00:00:00`);
  if (
    Number.isNaN(date.getTime()) ||
    String(date.getFullYear()) !== year ||
    String(date.getMonth() + 1).padStart(2, "0") !== month ||
    String(date.getDate()).padStart(2, "0") !== day
  ) {
    return null;
  }
  return candidate;
};

export const maskDobInput = (value) => {
  const cleaned = value.replace(/[^\d]/g, "").slice(0, 8);
  if (cleaned.length <= 2) return cleaned;
  if (cleaned.length <= 4) return `${cleaned.slice(0, 2)}-${cleaned.slice(2)}`;
  return `${cleaned.slice(0, 2)}-${cleaned.slice(2, 4)}-${cleaned.slice(4)}`;
};

export const FLIGHT_STEPS = [
  "Traveller details",
  "Seat selection",
  "Payment",
  "Confirmation",
];

export const HOTEL_STEPS = [
  "Guest details",
  "Review",
  "Payment",
  "Confirmation",
];
