/* ==========================================================================
   Navigation Data Mapping
   Defines structure, labels, and specific routing actions for footer links.
   Types: 'hash' (default #), 'route' (direct path), 'search' (hotel search), 'hotel' (hotel detail)
   ========================================================================== */

export const footerLinksData = [
  {
    id: "yatra-b2b",
    heading: "Explore YatraB2B",
    type: "hash",
    links: [
      { label: "About Us" },
      { label: "Investor Relations" },
      { label: "Careers" },
      { label: "Sustainability" },
      { label: "YatraB2B Foundation" },
      { label: "Legal Notices" },
      { label: "CSR Policy" },
      { label: "myPartner - Travel Agent Portal" },
      { label: "List your hotel" },
      { label: "Partners- Redbus" },
      { label: "Partners- Goibibo" },
      { label: "Advertise with Us" },
      { label: "Holiday-Franchise" },
    ],
  },
  {
    id: "about-site",
    heading: "Trust & Support",
    type: "hash",
    links: [
      { label: "Customer Support" },
      { label: "YatraB2B Black Loyalty Program" },
      { label: "Payment Security" },
      { label: "Privacy Policy" },
      { label: "Cookie Policy" },
      { label: "User Agreement" },
      { label: "Terms of Service" },
      { label: "Franchise Offices" },
      { label: "Make A Payment" },
      { label: "Work From Home" },
      { label: "Escalation Channel" },
    ],
  },
  {
    id: "services-offering",
    heading: "Our Core Services",
    type: "route",
    links: [
      { label: "Flight", path: "/" },
      { label: "Hotel", path: "/hotels" },
      { label: "Cab", path: "/cabs" },
      { label: "Package", path: "/packages" },
      { label: "Visa", path: "/visa" },
    ],
  },
  {
    id: "top-cities",
    heading: "Most Booked Domestic Cities",
    type: "search",
    links: [
      { label: "Hotels in Mumbai", targetLocation: "Mumbai" },
      { label: "Hotels in Delhi", targetLocation: "Delhi" },
      { label: "Hotels in Bengaluru", targetLocation: "Bengaluru" },
      { label: "Hotels in Goa", targetLocation: "Goa" },
      { label: "Hotels in Hyderabad", targetLocation: "Hyderabad" },
      { label: "Hotels in Pune", targetLocation: "Pune" },
      { label: "Hotels in Chennai", targetLocation: "Chennai" },
      { label: "Hotels in Jaipur", targetLocation: "Jaipur" },
      { label: "Hotels in Kolkata", targetLocation: "Kolkata" },
      { label: "Hotels in Udaipur", targetLocation: "Udaipur" },
    ],
  },
  {
    id: "top-properties",
    heading: "Exclusive Luxury Properties",
    type: "hotel",
    links: [
      { label: "The Oakwood Residency", code: "the-oakwood-residency" }, //[cite: 3]
      { label: "Grand Hyatt Regency", code: "grand-hyatt-regency" }, //[cite: 3]
      { label: "Taj Mahal Palace", code: "taj-mahal-palace" }, //[cite: 3]
      { label: "The Leela Palace", code: "leela-palace" }, //[cite: 3]
      { label: "ITC Grand Chola", code: "itc-grand-chola" }, //[cite: 3]
      { label: "The Oberoi Udaivilas", code: "oberoi-udaivilas" }, //[cite: 3]
      { label: "JW Marriott Mumbai Juhu", code: "jw-marriott-mumbai" }, //[cite: 3]
      { label: "Radisson Blu Jaipur", code: "radisson-blu-jaipur" }, //[cite: 3]
      { label: "Goa Marriott Resort & Spa", code: "marriott-goa-resort" }, //[cite: 3]
      { label: "Andaz Delhi", code: "andaz-delhi" }, //[cite: 3]
    ],
  },
  {
    id: "corporate-travel",
    heading: "Business & SME Travel Solutions",
    type: "hash",
    links: [
      { label: "Business Travel" },
      { label: "Corporate Travel" },
      { label: "Corporate Travel Management" },
      { label: "Corporate Travel Solution" },
      { label: "Corporate Hotel Booking" },
      { label: "Corporate Flight Booking" },
      { label: "Expense Management" },
      { label: "Corporate Expense Management" },
      { label: "GST on Hotel Rooms" },
      { label: "GST on Flight Tickets" },
      { label: "Business Travel for SME" },
      { label: "GST on International Flight Tickets" },
      { label: "GST on Bus Tickets" },
      { label: "GST on Train Tickets" },
      { label: "T&E (Travel & Expense)" },
      { label: "myBiz - Best Business Travel Platform" },
      { label: "GST Invoice for Corporate Travel" },
      { label: "myBiz for Small Business" },
      { label: "Free cancellation on International Flights" },
    ],
  },
  {
    id: "top-homestay-cities",
    heading: "Top-Rated Homestay Retreats",
    type: "search",
    links: [
      { label: "Stay at Goa", targetLocation: "Goa" },
      { label: "Stay at Kerala", targetLocation: "Kerala" },
      { label: "Stay at Coorg", targetLocation: "Coorg" },
      { label: "Stay at Manali", targetLocation: "Manali" },
      { label: "Stay at Ooty", targetLocation: "Ooty" },
      { label: "Stay at Darjeeling", targetLocation: "Darjeeling" },
      { label: "Stay at Munnar", targetLocation: "Munnar" },
      { label: "Stay at Wayanad", targetLocation: "Wayanad" },
      { label: "Stay at Shimla", targetLocation: "Shimla" },
      { label: "Stay at Pondicherry", targetLocation: "Pondicherry" },
    ],
  },
  {
    id: "trending-resort-cities",
    heading: "Sought-After Resort Escapes",
    type: "search",
    links: [
      { label: "Beach Resorts in Goa", targetLocation: "Goa" },
      { label: "Luxury Resorts in Rajasthan", targetLocation: "Rajasthan" },
      { label: "Hill Resorts in Himachal", targetLocation: "Himachal" },
      { label: "Nature Resorts in Kerala", targetLocation: "Kerala" },
      { label: "Spa Resorts in Pune", targetLocation: "Pune" },
      { label: "Backwater Resorts in Kumarakom", targetLocation: "Kumarakom" },
      { label: "Ski Resorts in Gulmarg", targetLocation: "Gulmarg" },
      { label: "Desert Camps in Jaisalmer", targetLocation: "Jaisalmer" },
    ],
  },
  {
    id: "international-destinations",
    heading: "Popular International Escapes",
    type: "search",
    links: [
      { label: "Hotels in Dubai", targetLocation: "Dubai" },
      { label: "Hotels in Singapore", targetLocation: "Singapore" },
      { label: "Hotels in Bangkok", targetLocation: "Bangkok" },
      { label: "Hotels in London", targetLocation: "London" },
      { label: "Hotels in New York", targetLocation: "New York" },
      { label: "Hotels in Paris", targetLocation: "Paris" },
      { label: "Hotels in Bali", targetLocation: "Bali" },
    ],
  },
  {
    id: "popular-flight-routes",
    heading: "Trending Flight Routes",
    type: "hash",
    links: [
      { label: "Delhi to Mumbai Flights" },
      { label: "Mumbai to Bengaluru Flights" },
      { label: "Bengaluru to Delhi Flights" },
      { label: "Delhi to Dubai Flights" },
      { label: "Mumbai to London Flights" },
      { label: "Chennai to Singapore Flights" },
      { label: "Hyderabad to Chicago Flights" },
    ],
  },
];