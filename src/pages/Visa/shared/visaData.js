export const defaultVisaApplicant = {
  destination: "Dubai, UAE",
  visaType: "Tourist Visa",
  travelDate: "2026-08-18",
  fullName: "",
  phone: "",
  email: "",
  passport: "",
};

export const VISA_STEPS = ["Select visa", "Information", "Documents", "Review", "Payment", "Confirmed"];

export const visaDocuments = [
  "Passport front and back copy",
  "Recent passport-size photograph",
  "Return flight or hotel booking proof",
  "Bank statement for last 3 months",
];

export const visaPaymentMethods = [
  { key: "upi", label: "UPI", icon: "bi-phone" },
  { key: "card", label: "Card", icon: "bi-credit-card" },
  { key: "netbanking", label: "Net Banking", icon: "bi-bank" },
];

export const visaFee = {
  base: 3499,
  service: 499,
  taxes: 360,
  total: 4358,
};

export const money = (value) => `INR ${Number(value).toLocaleString("en-IN")}`;
