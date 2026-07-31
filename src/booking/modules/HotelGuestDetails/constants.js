export const EMPTY_GUEST = {
  title: "",
  first: "",
  last: "",
  email: "",
  phone: "",
  countryCode: "+91",
};

export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const NAME_REGEX = /^[a-zA-Z\s'-]{2,}$/;

export const TAX_RATE = 0.12;
export const INSURANCE_PER_NIGHT = 199;
export const SPECIAL_REQUEST_MAX = 500;

/** Fallback coupons when DEMO_COUPONS miss a code entered manually */
export const FALLBACK_COUPONS = {
  HOTEL500: { code: "HOTEL500", discount: 500, label: "₹500 off" },
  WELCOMETRIP: { code: "WELCOMETRIP", discount: 200, label: "₹200 off" },
};

export const emptyGst = () => ({
  enabled: false,
  companyName: "",
  gstin: "",
  companyAddress: "",
});

export const IMPORTANT_INFO = [
  {
    icon: "bi-person-vcard",
    text: "Primary guest must present a valid government photo ID at check-in (Aadhaar, Passport, Driving Licence or Voter ID).",
  },
  {
    icon: "bi-clock-history",
    text: "Standard check-in is 2:00 PM and check-out is 11:00 AM. Early check-in / late check-out is subject to availability.",
  },
  {
    icon: "bi-shield-exclamation",
    text: "Couples are welcome. Unmarried couples must carry valid photo ID. PAN Card is not accepted as ID proof.",
  },
  {
    icon: "bi-cash-coin",
    text: "Extra charges for room service, laundry, minibar or additional guests may apply and are payable at the property.",
  },
];

export const WELCOME_PERKS = [
  "Complimentary welcome drink on arrival",
  "Free room upgrade (subject to availability)",
  "10% off spa treatments during stay",
];

export const INSURANCE_PERKS = [
  "Medical expenses up to ₹5 Lakh",
  "Trip cancellation cover",
  "Baggage loss / delay",
];

export const DEFAULT_HOTEL_IMAGE =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80";
