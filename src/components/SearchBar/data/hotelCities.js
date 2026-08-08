import goaIcon from "../../../assets/icons/goa.png";
import manaliIcon from "../../../assets/icons/manali.png";
import jaipurIcon from "../../../assets/icons/jaipur.png";
import udaipurIcon from "../../../assets/icons/udaipur.png";
import { hotelOptions } from "../../../data/hotelData";

// Extract unique cities & locations from hotelOptions in hotelData.js
const optionsCitiesList = [];
const seenCities = new Set();

if (Array.isArray(hotelOptions)) {
  hotelOptions.forEach((h) => {
    const parts = (h.location || "").split(",").map((s) => s.trim());
    const area = parts.length > 1 ? parts[0] : "";
    const city = parts.length > 1 ? parts[1] : parts[0];

    if (city && !seenCities.has(city.toLowerCase())) {
      seenCities.add(city.toLowerCase());
      optionsCitiesList.push({
        city,
        area: area ? `${area}, India` : `${city}, India`,
        state: city,
        country: "India",
        properties: h.reviewCount || 420,
        image: h.image || `https://picsum.photos/seed/${city}/800/600`,
      });
    }
  });
}

export const HOTEL_POPULAR_DESTINATIONS = [
  { city: "Goa", country: "India", tagline: "Beach Stays", icon: goaIcon },
  {
    city: "Manali",
    country: "India",
    tagline: "Mountain Stays",
    icon: manaliIcon,
  },
  {
    city: "Jaipur",
    country: "India",
    tagline: "Heritage Stays",
    icon: jaipurIcon,
  },
  {
    city: "Udaipur",
    country: "India",
    tagline: "Lake Stays",
    icon: udaipurIcon,
  },
];

const ALL_HOTEL_CITIES = [
  ...optionsCitiesList,
  {
    city: "Agra",
    country: "India",
    state: "Uttar Pradesh",
    properties: 672,
    image: "https://picsum.photos/seed/Agra/800/600",
  },
  {
    city: "Varanasi",
    country: "India",
    state: "Uttar Pradesh",
    properties: 845,
    image: "https://picsum.photos/seed/Varanasi/800/600",
  },
  {
    city: "Lucknow",
    country: "India",
    state: "Uttar Pradesh",
    properties: 423,
    image: "https://picsum.photos/seed/Lucknow/800/600",
  },
  {
    city: "Kanpur",
    country: "India",
    state: "Uttar Pradesh",
    properties: 215,
    image: "https://picsum.photos/seed/Kanpur/800/600",
  },
  {
    city: "Amritsar",
    country: "India",
    state: "Punjab",
    properties: 534,
    image: "https://picsum.photos/seed/Amritsar/800/600",
  },
  {
    city: "Chandigarh",
    country: "India",
    state: "Chandigarh",
    properties: 389,
    image: "https://picsum.photos/seed/Chandigarh/800/600",
  },
  {
    city: "Bhopal",
    country: "India",
    state: "Madhya Pradesh",
    properties: 276,
    image: "https://picsum.photos/seed/Bhopal/800/600",
  },
  {
    city: "Indore",
    country: "India",
    state: "Madhya Pradesh",
    properties: 412,
    image: "https://picsum.photos/seed/Indore/800/600",
  },
  {
    city: "Nagpur",
    country: "India",
    state: "Maharashtra",
    properties: 341,
    image: "https://picsum.photos/seed/Nagpur/800/600",
  },
  {
    city: "Nashik",
    country: "India",
    state: "Maharashtra",
    properties: 298,
    image: "https://picsum.photos/seed/Nashik/800/600",
  },
  {
    city: "Aurangabad",
    country: "India",
    state: "Maharashtra",
    properties: 245,
    image: "https://picsum.photos/seed/Aurangabad/800/600",
  },
  {
    city: "Surat",
    country: "India",
    state: "Gujarat",
    properties: 367,
    image: "https://picsum.photos/seed/Surat/800/600",
  },
  {
    city: "Vadodara",
    country: "India",
    state: "Gujarat",
    properties: 289,
    image: "https://picsum.photos/seed/Vadodara/800/600",
  },
  {
    city: "Rajkot",
    country: "India",
    state: "Gujarat",
    properties: 198,
    image: "https://picsum.photos/seed/Rajkot/800/600",
  },
  {
    city: "Patna",
    country: "India",
    state: "Bihar",
    properties: 234,
    image: "https://picsum.photos/seed/Patna/800/600",
  },
  {
    city: "Bhubaneswar",
    country: "India",
    state: "Odisha",
    properties: 312,
    image: "https://picsum.photos/seed/Bhubaneswar/800/600",
  },
  {
    city: "Puri",
    country: "India",
    state: "Odisha",
    properties: 487,
    image: "https://picsum.photos/seed/Puri/800/600",
  },
  {
    city: "Guwahati",
    country: "India",
    state: "Assam",
    properties: 356,
    image: "https://picsum.photos/seed/Guwahati/800/600",
  },
  {
    city: "Mysore",
    country: "India",
    state: "Karnataka",
    properties: 445,
    image: "https://picsum.photos/seed/Mysore/800/600",
  },
  {
    city: "Mangalore",
    country: "India",
    state: "Karnataka",
    properties: 267,
    image: "https://picsum.photos/seed/Mangalore/800/600",
  },
  {
    city: "Coimbatore",
    country: "India",
    state: "Tamil Nadu",
    properties: 334,
    image: "https://picsum.photos/seed/Coimbatore/800/600",
  },
  {
    city: "Madurai",
    country: "India",
    state: "Tamil Nadu",
    properties: 289,
    image: "https://picsum.photos/seed/Madurai/800/600",
  },
  {
    city: "Ooty",
    country: "India",
    state: "Tamil Nadu",
    properties: 567,
    image: "https://picsum.photos/seed/Ooty/800/600",
  },
  {
    city: "Kodaikanal",
    country: "India",
    state: "Tamil Nadu",
    properties: 432,
    image: "https://picsum.photos/seed/Kodaikanal/800/600",
  },
  {
    city: "Thiruvananthapuram",
    country: "India",
    state: "Kerala",
    properties: 378,
    image: "https://picsum.photos/seed/Thiruvananthapuram/800/600",
  },
  {
    city: "Kozhikode",
    country: "India",
    state: "Kerala",
    properties: 245,
    image: "https://picsum.photos/seed/Kozhikode/800/600",
  },
  {
    city: "Munnar",
    country: "India",
    state: "Kerala",
    properties: 612,
    image: "https://picsum.photos/seed/Munnar/800/600",
  },
  {
    city: "Srinagar",
    country: "India",
    state: "Jammu and Kashmir",
    properties: 523,
    image: "https://picsum.photos/seed/Srinagar/800/600",
  },
  {
    city: "Leh",
    country: "India",
    state: "Ladakh",
    properties: 314,
    image: "https://picsum.photos/seed/Leh/800/600",
  },
  {
    city: "Rishikesh",
    country: "India",
    state: "Uttarakhand",
    properties: 689,
    image: "https://picsum.photos/seed/Rishikesh/800/600",
  },
  {
    city: "Haridwar",
    country: "India",
    state: "Uttarakhand",
    properties: 456,
    image: "https://picsum.photos/seed/Haridwar/800/600",
  },
  {
    city: "Dehradun",
    country: "India",
    state: "Uttarakhand",
    properties: 398,
    image: "https://picsum.photos/seed/Dehradun/800/600",
  },
  {
    city: "Nainital",
    country: "India",
    state: "Uttarakhand",
    properties: 476,
    image: "https://picsum.photos/seed/Nainital/800/600",
  },
  {
    city: "Jodhpur",
    country: "India",
    state: "Rajasthan",
    properties: 412,
    image: "https://picsum.photos/seed/Jodhpur/800/600",
  },
  {
    city: "Jaisalmer",
    country: "India",
    state: "Rajasthan",
    properties: 345,
    image: "https://picsum.photos/seed/Jaisalmer/800/600",
  },
  {
    city: "Bikaner",
    country: "India",
    state: "Rajasthan",
    properties: 213,
    image: "https://picsum.photos/seed/Bikaner/800/600",
  },
  {
    city: "Pushkar",
    country: "India",
    state: "Rajasthan",
    properties: 534,
    image: "https://picsum.photos/seed/Pushkar/800/600",
  },
  {
    city: "Mount Abu",
    country: "India",
    state: "Rajasthan",
    properties: 287,
    image: "https://picsum.photos/seed/MountAbu/800/600",
  },
  {
    city: "Pondicherry",
    country: "India",
    state: "Puducherry",
    properties: 634,
    image: "https://picsum.photos/seed/Pondicherry/800/600",
  },
  {
    city: "Port Blair",
    country: "India",
    state: "Andaman and Nicobar Islands",
    properties: 198,
    image: "https://picsum.photos/seed/PortBlair/800/600",
  },
  { city: "New Delhi", country: "India", state: "Delhi", properties: 2341 },
  { city: "Mumbai", country: "India", state: "Maharashtra", properties: 1856 },
  { city: "Bangalore", country: "India", state: "Karnataka", properties: 1523 },
  { city: "Hyderabad", country: "India", state: "Telangana", properties: 892 },
  { city: "Chennai", country: "India", state: "Tamil Nadu", properties: 756 },
  { city: "Kolkata", country: "India", state: "West Bengal", properties: 634 },
  { city: "Pune", country: "India", state: "Maharashtra", properties: 987 },
  { city: "Ahmedabad", country: "India", state: "Gujarat", properties: 521 },
  { city: "Jaipur", country: "India", state: "Rajasthan", properties: 798 },
  { city: "Goa", country: "India", state: "Goa", properties: 1205 },
  {
    city: "Manali",
    country: "India",
    state: "Himachal Pradesh",
    properties: 543,
  },
  {
    city: "Shimla",
    country: "India",
    state: "Himachal Pradesh",
    properties: 412,
  },
  { city: "Udaipur", country: "India", state: "Rajasthan", properties: 521 },
  { city: "Kochi", country: "India", state: "Kerala", properties: 678 },
  {
    city: "Darjeeling",
    country: "India",
    state: "West Bengal",
    properties: 356,
  },
];

export const HOTEL_CITIES = ALL_HOTEL_CITIES.filter((item, index, self) =>
  index === self.findIndex((t) => t.city.toLowerCase() === item.city.toLowerCase())
);
