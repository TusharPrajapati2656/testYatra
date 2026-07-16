/**
 * Static data mapping for supported countries, options, lists, and FAQs
 */

export const visaCountries = {
  "united-states": {
    name: "United States of America",
    shortName: "United States",
    flag: "🇺🇸",
    type: "Tourist Visa (B1/B2)",
    image: "https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=1600&q=85",
    processing: "5 - 7 working days",
    price: "₹8,160",
    validity: "Up to 10 years",
    stay: "Up to 180 days",
    entry: "Multiple entry",
  },
  "united-kingdom": {
    name: "United Kingdom",
    flag: "🇬🇧",
    type: "Standard Visitor Visa",
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1600&q=85",
    processing: "15 - 20 working days",
    price: "₹10,538",
    validity: "Up to 6 months",
    stay: "Up to 180 days",
    entry: "Multiple entry",
  },
  canada: {
    name: "Canada",
    flag: "🇨🇦",
    type: "Visitor Visa",
    image: "https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&fit=crop&w=1600&q=85",
    processing: "10 - 15 working days",
    price: "₹9,743",
    validity: "Up to 10 years",
    stay: "Up to 180 days",
    entry: "Multiple entry",
  },
  australia: {
    name: "Australia",
    flag: "🇦🇺",
    type: "Visitor Visa",
    image: "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?auto=format&fit=crop&w=1600&q=85",
    processing: "7 - 10 working days",
    price: "₹7,620",
    validity: "Up to 12 months",
    stay: "Up to 90 days",
    entry: "Multiple entry",
  },
  schengen: {
    name: "Schengen (Europe)",
    flag: "🇪🇺",
    type: "Short Stay Visa",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1600&q=85",
    processing: "15 - 30 working days",
    price: "₹6,180",
    validity: "Up to 180 days",
    stay: "Up to 90 days",
    entry: "Multiple entry",
  },
};

export const fallbackVisa = {
  name: "International Visa",
  flag: "🌍",
  type: "Tourist Visa",
  image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=85",
  processing: "7 - 10 working days",
  price: "₹5,999",
  validity: "As per approval",
  stay: "Up to 90 days",
  entry: "Multiple entry",
};

export const requiredDocumentsList = [
  "Valid passport with at least six months validity",
  "Completed visa application form",
  "Recent passport-size photographs",
  "Proof of accommodation and return travel",
  "Bank statements for the last three months",
];

export const visaProcessSteps = [
  "Search Country",
  "Fill Application",
  "Upload Documents",
  "Pay Fees",
  "Verification",
  "Visa Approved",
];

export const visaFaqsList = [
  "How long does it take to get a tourist visa?",
  "How much bank balance is required for this visa?",
  "Can I extend my tourist visa?",
  "Is an interview mandatory for this visa?",
];

export const visaTypeOptions = [
  { value: "Tourist Visa", label: "Tourist visa", note: "Leisure, visits & short stays" },
  { value: "Business Visa", label: "Business visa", note: "Meetings, events & work travel" },
  { value: "Student Visa", label: "Student visa", note: "Study at an approved institution" },
  { value: "Transit Visa", label: "Transit visa", note: "Connecting through the country" },
];

export const relatedCountries = [
  { path: "/visa/details/canada", label: "Canada", flag: "🇨🇦" },
  { path: "/visa/details/united-kingdom", label: "United Kingdom", flag: "🇬🇧" },
  { path: "/visa/details/australia", label: "Australia", flag: "🇦🇺" },
];