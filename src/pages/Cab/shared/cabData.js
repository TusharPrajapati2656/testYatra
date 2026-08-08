export const addDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

// Returns the next upcoming 30-minute slot from current local time (e.g. "14:30")
export const getCurrentTimeSlot = () => {
  const now = new Date();
  const totalMinutes = now.getHours() * 60 + now.getMinutes();
  // Round UP to next 30-min boundary
  const slotMinutes = Math.ceil(totalMinutes / 30) * 30;
  const clampedMinutes = slotMinutes >= 1440 ? 0 : slotMinutes; // wrap midnight
  const hours = String(Math.floor(clampedMinutes / 60)).padStart(2, "0");
  const mins = clampedMinutes % 60 === 0 ? "00" : "30";
  return `${hours}:${mins}`;
};

export const defaultCabSearch = {
  pickup: "New Delhi Railway Station",
  drop: "Indira Gandhi International Airport",
  tripType: "one-way",
  pickupDate: addDays(1),
  pickupTime: getCurrentTimeSlot(),
};

export const cabTripTypes = [
  { key: "one-way", label: "One-way" },
  { key: "round-trip", label: "Round-trip" },
  { key: "airport", label: "Airport Transfer" },
  { key: "rental", label: "Hourly Rental" },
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

import goaIcon from "../../../assets/icons/goa.png";
import manaliIcon from "../../../assets/icons/manali.png";
import jaipurIcon from "../../../assets/icons/jaipur.png";
import udaipurIcon from "../../../assets/icons/udaipur.png";
import baliIcon from "../../../assets/icons/bali.png";
import dubaiIcon from "../../../assets/icons/dubai.png";

export const cabPopularRoutes = [
  {
    pickup: "Delhi",
    drop: "Goa",
    fromName: "Delhi",
    toName: "Goa",
    image: goaIcon,
    subIcon: "🚖",
    subText: "Daily Express Cab",
  },
  {
    pickup: "Delhi",
    drop: "Manali",
    fromName: "Delhi",
    toName: "Manali",
    image: manaliIcon,
    subIcon: "🚖",
    subText: "Outstation Taxi",
  },
  {
    pickup: "Delhi",
    drop: "Jaipur",
    fromName: "Delhi",
    toName: "Jaipur",
    image: jaipurIcon,
    subIcon: "🚕",
    subText: "Highway One-Way",
  },
  {
    pickup: "Mumbai",
    drop: "Udaipur",
    fromName: "Mumbai",
    toName: "Udaipur",
    image: udaipurIcon,
    subIcon: "🚗",
    subText: "Intercity Cab",
  },
  {
    pickup: "Delhi",
    drop: "Agra",
    fromName: "Delhi",
    toName: "Agra",
    image: jaipurIcon,
    subIcon: "🚕",
    subText: "Taj Mahal Express",
  },
  {
    pickup: "Delhi",
    drop: "Chandigarh",
    fromName: "Delhi",
    toName: "Chandigarh",
    image: manaliIcon,
    subIcon: "🚖",
    subText: "Highway Cab",
  },
  {
    pickup: "Mumbai",
    drop: "Pune",
    fromName: "Mumbai",
    toName: "Pune",
    image: baliIcon,
    subIcon: "🚗",
    subText: "Express One-Way",
  },
  {
    pickup: "Bengaluru",
    drop: "Mysuru",
    fromName: "Bengaluru",
    toName: "Mysuru",
    image: dubaiIcon,
    subIcon: "🚖",
    subText: "Palace City Cab",
  },
  {
    pickup: "Delhi",
    drop: "Dehradun",
    fromName: "Delhi",
    toName: "Dehradun",
    image: manaliIcon,
    subIcon: "🚕",
    subText: "Hill Station Ride",
  },
  {
    pickup: "Jaipur",
    drop: "Udaipur",
    fromName: "Jaipur",
    toName: "Udaipur",
    image: udaipurIcon,
    subIcon: "🚗",
    subText: "Rajasthan Road Trip",
  },
  {
    pickup: "Chennai",
    drop: "Pondicherry",
    fromName: "Chennai",
    toName: "Pondicherry",
    image: goaIcon,
    subIcon: "🚖",
    subText: "Coastal Drive",
  },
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

export const getCabById = (id) => {
  const found = cabTypes.find((cab) => cab.id === id);
  if (found) return found;

  return {
    id: id || "sedan-prime",
    type: "Sedan",
    model: "Dzire, Etios or similar",
    image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=900",
    seats: 4,
    ac: true,
    fare: 1499,
    eta: "8 min",
    baggage: "2 bags",
    tag: "Best Value",
    driver: {
      name: "Ramesh Kumar",
      rating: 4.8,
      trips: 1820,
      phone: "+91 98765 43210",
    },
  };
};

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
