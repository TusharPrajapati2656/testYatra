export const addDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

export const defaultCabSearch = {
  pickup: "New Delhi Railway Station",
  drop: "Indira Gandhi International Airport",
  tripType: "one-way",
  pickupDate: addDays(0),
  pickupTime: "09:30",
};

export const cabTripTypes = [
  { key: "one-way", label: "One-way" },
  { key: "round-trip", label: "Round-trip" },
  { key: "airport", label: "Airport Transfer" },
  { key: "rental", label: "Local Rental" },
];

export const cabLocations = [
  "New Delhi Railway Station",
  "Indira Gandhi International Airport",
  "Connaught Place",
  "Gurugram Cyber Hub",
  "Noida Sector 62",
  "Mumbai Airport T2",
  "Bandra Kurla Complex",
  "Bengaluru Airport",
  "MG Road Bengaluru",
  "Hyderabad HITEC City",
];

export const cabRentalPackages = [
  { key: "4hr-40km", label: "4 Hrs / 40 KM" },
  { key: "8hr-80km", label: "8 Hrs / 80 KM" },
  { key: "12hr-120km", label: "12 Hrs / 120 KM" },
];

export const cabPopularRoutes = [
  { pickup: "New Delhi Railway Station", drop: "Indira Gandhi International Airport" },
  { pickup: "Connaught Place", drop: "Gurugram Cyber Hub" },
  { pickup: "Noida Sector 62", drop: "Indira Gandhi International Airport" },
  { pickup: "Mumbai Airport T2", drop: "Bandra Kurla Complex" },
];

export const cabTypes = [
  {
    id: "hatchback-zest",
    type: "Hatchback",
    model: "WagonR or similar",
    image: "https://images.unsplash.com/photo-1542362567-b07e54358753?q=80&w=900",
    seats: 4,
    ac: true,
    fare: 899,
    eta: "7 min",
    baggage: "2 bags",
    tag: "Lowest fare",
    driver: {
      name: "Ramesh Kumar",
      rating: 4.7,
      trips: 1820,
      phone: "+91 98765 43210",
    },
  },
  {
    id: "sedan-prime",
    type: "Sedan",
    model: "Dzire, Etios or similar",
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=900",
    seats: 4,
    ac: true,
    fare: 1199,
    eta: "9 min",
    baggage: "3 bags",
    tag: "Recommended",
    driver: {
      name: "Amit Rana",
      rating: 4.8,
      trips: 2145,
      phone: "+91 99887 76655",
    },
  },
  {
    id: "suv-comfort",
    type: "SUV",
    model: "Ertiga or similar",
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=900",
    seats: 6,
    ac: true,
    fare: 1699,
    eta: "12 min",
    baggage: "4 bags",
    tag: "Family pick",
    driver: {
      name: "Mohit Saini",
      rating: 4.6,
      trips: 1540,
      phone: "+91 91234 56780",
    },
  },
  {
    id: "innova-premium",
    type: "Innova",
    model: "Innova Crysta",
    image: "https://images.unsplash.com/photo-1603386329225-868f9b1ee6c9?q=80&w=900",
    seats: 6,
    ac: true,
    fare: 2299,
    eta: "15 min",
    baggage: "5 bags",
    tag: "Premium",
    driver: {
      name: "Sunil Yadav",
      rating: 4.9,
      trips: 2760,
      phone: "+91 90000 11122",
    },
  },
];

export const defaultRider = {
  name: "",
  phone: "",
  email: "",
  instructions: "",
};

export const paymentMethods = [
  { key: "upi", label: "UPI", icon: "bi-phone" },
  { key: "card", label: "Card", icon: "bi-credit-card" },
  { key: "netbanking", label: "Net Banking", icon: "bi-bank" },
  { key: "wallet", label: "Wallet", icon: "bi-wallet2" },
];

export const CAB_STEPS = ["Search", "Review", "Payment", "Confirmed"];

export const money = (value) => `INR ${Number(value).toLocaleString("en-IN")}`;

export const getCabById = (id) => cabTypes.find((cab) => cab.id === id);

export const getCabFareBreakup = (cab) => {
  const base = cab?.fare || cabTypes[1].fare;
  const taxes = Math.round(base * 0.12);
  const convenience = 49;
  return {
    base,
    taxes,
    convenience,
    discount: 0,
    total: base + taxes + convenience,
  };
};
