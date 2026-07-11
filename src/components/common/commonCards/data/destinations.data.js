/**
 * destinations.data.js
 * ------------------------------------------------------------------
 * Source of truth for destination listings. In a real app this array
 * would be replaced by a fetch/query (REST, GraphQL, CMS) that resolves
 * to the same shape — the UI layer never needs to change.
 *
 * NOTE: imageUrl/avatar imageUrl values use placeholder CDNs
 * (picsum.photos / pravatar.cc) so the file runs standalone. Swap for
 * your real asset/CDN URLs before shipping.
 *
 * @typedef {Object} DestinationAvatar
 * @property {string} id
 * @property {string} imageUrl
 * @property {string} alt
 *
 * @typedef {"duration"|"reviews"|"activities"|"trusted"} StatKey
 *
 * @typedef {Object} DestinationStat
 * @property {StatKey} key
 * @property {string} label
 * @property {string} subLabel
 *
 * @typedef {"beach"|"sightseeing"|"breakfast"|"adventure"|"trekking"|"wildlife"|"heritage"|"nightlife"|"shopping"|"wellness"} TagKey
 *
 * @typedef {Object} DestinationTag
 * @property {TagKey} key
 * @property {string} label
 *
 * @typedef {Object} Destination
 * @property {string} id
 * @property {string} name
 * @property {string} country
 * @property {string} description
 * @property {string} imageUrl
 * @property {string} imageAlt
 * @property {string} [badgeLabel]
 * @property {number} rating
 * @property {string} ratingLabel
 * @property {number} reviewCount
 * @property {string} travelerCount
 * @property {string} travelerNote
 * @property {DestinationAvatar[]} avatars
 * @property {DestinationStat[]} stats
 * @property {number} priceCurrent
 * @property {number} priceOriginal
 * @property {number} discountPercent
 * @property {DestinationTag[]} tags
 */

/** @type {Destination[]} */
export const destinations = [
  // {
  //   id: "goa",
  //   name: "Goa",
  //   country: "India",
  //   description:
  //     "Golden beaches, vibrant nightlife, and Portuguese heritage — Goa is your perfect tropical escape.",
  //   imageUrl: "https://picsum.photos/seed/goa-beach/900/700",
  //   imageAlt: "Palm tree and sailboat on a Goa beach at sunset",
  //   badgeLabel: "BEST SELLER",
  //   rating: 4.6,
  //   ratingLabel: "Excellent",
  //   reviewCount: 1284,
  //   travelerCount: "10K+",
  //   travelerNote: "Rated for experience",
  //   avatars: [
  //     {
  //       id: "a1",
  //       imageUrl: "https://i.pravatar.cc/150?img=12",
  //       alt: "Traveler avatar",
  //     },
  //     {
  //       id: "a2",
  //       imageUrl: "https://i.pravatar.cc/150?img=47",
  //       alt: "Traveler avatar",
  //     },
  //     {
  //       id: "a3",
  //       imageUrl: "https://i.pravatar.cc/150?img=32",
  //       alt: "Traveler avatar",
  //     },
  //   ],
  //   stats: [
  //     { key: "duration", label: "4N / 5D", subLabel: "Duration" },
  //     { key: "reviews", label: "1284+", subLabel: "Reviews" },
  //     { key: "activities", label: "Activities", subLabel: "Adventure" },
  //     { key: "trusted", label: "Trusted", subLabel: "by 10K+ travelers" },
  //   ],
  //   priceCurrent: 18999,
  //   priceOriginal: 24999,
  //   discountPercent: 24,
  //   tags: [
  //     { key: "beach", label: "Beach" },
  //     { key: "sightseeing", label: "Sightseeing" },
  //     { key: "breakfast", label: "Breakfast" },
  //   ],
  // },
  // {
  //   id: "manali",
  //   name: "Manali",
  //   country: "India",
  //   description:
  //     "Snow-capped peaks, pine forests, and riverside cafés — Manali blends adventure with alpine calm.",
  //   imageUrl: "https://picsum.photos/seed/manali-mountains/900/700",
  //   imageAlt: "Snow-capped mountains above a pine valley in Manali",
  //   badgeLabel: "TRENDING",
  //   rating: 4.7,
  //   ratingLabel: "Excellent",
  //   reviewCount: 962,
  //   travelerCount: "8K+",
  //   travelerNote: "Loved for scenery",
  //   avatars: [
  //     {
  //       id: "a1",
  //       imageUrl: "https://i.pravatar.cc/150?img=5",
  //       alt: "Traveler avatar",
  //     },
  //     {
  //       id: "a2",
  //       imageUrl: "https://i.pravatar.cc/150?img=15",
  //       alt: "Traveler avatar",
  //     },
  //     {
  //       id: "a3",
  //       imageUrl: "https://i.pravatar.cc/150?img=23",
  //       alt: "Traveler avatar",
  //     },
  //   ],
  //   stats: [
  //     { key: "duration", label: "5N / 6D", subLabel: "Duration" },
  //     { key: "reviews", label: "962+", subLabel: "Reviews" },
  //     { key: "activities", label: "Activities", subLabel: "Trekking" },
  //     { key: "trusted", label: "Trusted", subLabel: "by 8K+ travelers" },
  //   ],
  //   priceCurrent: 21499,
  //   priceOriginal: 27999,
  //   discountPercent: 23,
  //   tags: [
  //     { key: "trekking", label: "Trekking" },
  //     { key: "adventure", label: "Adventure" },
  //     { key: "sightseeing", label: "Sightseeing" },
  //   ],
  // },
  {
    id: "kerala-backwaters",
    name: "Kerala",
    country: "India",
    description:
      "Drift through palm-lined backwaters on a houseboat — Kerala moves at the pace of still water.",
    imageUrl: "https://picsum.photos/seed/kerala-backwaters/900/700",
    imageAlt: "Houseboat on the Kerala backwaters",
    rating: 4.8,
    ratingLabel: "Excellent",
    reviewCount: 1540,
    travelerCount: "12K+",
    travelerNote: "Rated for relaxation",
    avatars: [
      {
        id: "a1",
        imageUrl: "https://i.pravatar.cc/150?img=9",
        alt: "Traveler avatar",
      },
      {
        id: "a2",
        imageUrl: "https://i.pravatar.cc/150?img=21",
        alt: "Traveler avatar",
      },
      {
        id: "a3",
        imageUrl: "https://i.pravatar.cc/150?img=36",
        alt: "Traveler avatar",
      },
    ],
    stats: [
      { key: "duration", label: "3N / 4D", subLabel: "Duration" },
      { key: "reviews", label: "1540+", subLabel: "Reviews" },
      { key: "activities", label: "Activities", subLabel: "Wellness" },
      { key: "trusted", label: "Trusted", subLabel: "by 12K+ travelers" },
    ],
    priceCurrent: 16499,
    priceOriginal: 20999,
    discountPercent: 21,
    tags: [
      { key: "wellness", label: "Ayurveda" },
      { key: "sightseeing", label: "Sightseeing" },
      { key: "breakfast", label: "Breakfast" },
    ],
  },
  {
    id: "jaipur",
    name: "Jaipur",
    country: "India",
    description:
      "Pink sandstone forts and bazaars full of colour — Jaipur is Rajasthan's royal front door.",
    imageUrl: "https://picsum.photos/seed/jaipur-fort/900/700",
    imageAlt: "Sandstone fort overlooking Jaipur city",
    badgeLabel: "BEST SELLER",
    rating: 4.5,
    ratingLabel: "Very Good",
    reviewCount: 2103,
    travelerCount: "15K+",
    travelerNote: "Rated for heritage",
    avatars: [
      {
        id: "a1",
        imageUrl: "https://i.pravatar.cc/150?img=41",
        alt: "Traveler avatar",
      },
      {
        id: "a2",
        imageUrl: "https://i.pravatar.cc/150?img=18",
        alt: "Traveler avatar",
      },
      {
        id: "a3",
        imageUrl: "https://i.pravatar.cc/150?img=6",
        alt: "Traveler avatar",
      },
    ],
    stats: [
      { key: "duration", label: "2N / 3D", subLabel: "Duration" },
      { key: "reviews", label: "2103+", subLabel: "Reviews" },
      { key: "activities", label: "Activities", subLabel: "Heritage" },
      { key: "trusted", label: "Trusted", subLabel: "by 15K+ travelers" },
    ],
    priceCurrent: 12999,
    priceOriginal: 16999,
    discountPercent: 24,
    tags: [
      { key: "heritage", label: "Heritage" },
      { key: "shopping", label: "Shopping" },
      { key: "sightseeing", label: "Sightseeing" },
    ],
  },
  {
    id: "ladakh",
    name: "Ladakh",
    country: "India",
    description:
      "High-altitude desert, turquoise lakes, and ancient monasteries — Ladakh feels like another planet.",
    imageUrl: "https://picsum.photos/seed/ladakh-lake/900/700",
    imageAlt: "Turquoise lake surrounded by barren mountains in Ladakh",
    badgeLabel: "TRENDING",
    rating: 4.9,
    ratingLabel: "Exceptional",
    reviewCount: 731,
    travelerCount: "5K+",
    travelerNote: "Rated for adventure",
    avatars: [
      {
        id: "a1",
        imageUrl: "https://i.pravatar.cc/150?img=27",
        alt: "Traveler avatar",
      },
      {
        id: "a2",
        imageUrl: "https://i.pravatar.cc/150?img=33",
        alt: "Traveler avatar",
      },
      {
        id: "a3",
        imageUrl: "https://i.pravatar.cc/150?img=44",
        alt: "Traveler avatar",
      },
    ],
    stats: [
      { key: "duration", label: "6N / 7D", subLabel: "Duration" },
      { key: "reviews", label: "731+", subLabel: "Reviews" },
      { key: "activities", label: "Activities", subLabel: "Adventure" },
      { key: "trusted", label: "Trusted", subLabel: "by 5K+ travelers" },
    ],
    priceCurrent: 28999,
    priceOriginal: 35999,
    discountPercent: 19,
    tags: [
      { key: "adventure", label: "Adventure" },
      { key: "trekking", label: "Trekking" },
      { key: "sightseeing", label: "Sightseeing" },
    ],
  },
  {
    id: "andaman",
    name: "Andaman",
    country: "India",
    description:
      "Powder-white beaches and coral reefs in the Bay of Bengal — Andaman is India's island getaway.",
    imageUrl: "https://picsum.photos/seed/andaman-island/900/700",
    imageAlt: "Turquoise water and white sand beach in the Andaman Islands",
    rating: 4.7,
    ratingLabel: "Excellent",
    reviewCount: 1098,
    travelerCount: "9K+",
    travelerNote: "Rated for beaches",
    avatars: [
      {
        id: "a1",
        imageUrl: "https://i.pravatar.cc/150?img=51",
        alt: "Traveler avatar",
      },
      {
        id: "a2",
        imageUrl: "https://i.pravatar.cc/150?img=52",
        alt: "Traveler avatar",
      },
      {
        id: "a3",
        imageUrl: "https://i.pravatar.cc/150?img=53",
        alt: "Traveler avatar",
      },
    ],
    stats: [
      { key: "duration", label: "4N / 5D", subLabel: "Duration" },
      { key: "reviews", label: "1098+", subLabel: "Reviews" },
      { key: "activities", label: "Activities", subLabel: "Water Sports" },
      { key: "trusted", label: "Trusted", subLabel: "by 9K+ travelers" },
    ],
    priceCurrent: 23999,
    priceOriginal: 29999,
    discountPercent: 20,
    tags: [
      { key: "beach", label: "Beach" },
      { key: "adventure", label: "Scuba Diving" },
      { key: "breakfast", label: "Breakfast" },
    ],
  },
  {
    id: "rishikesh",
    name: "Rishikesh",
    country: "India",
    description:
      "Ganga rapids, riverside ashrams, and mountain air — Rishikesh is the yoga capital of the world.",
    imageUrl: "https://picsum.photos/seed/rishikesh-ganga/900/700",
    imageAlt: "Suspension bridge over the Ganges in Rishikesh",
    rating: 4.6,
    ratingLabel: "Excellent",
    reviewCount: 845,
    travelerCount: "7K+",
    travelerNote: "Rated for wellness",
    avatars: [
      {
        id: "a1",
        imageUrl: "https://i.pravatar.cc/150?img=13",
        alt: "Traveler avatar",
      },
      {
        id: "a2",
        imageUrl: "https://i.pravatar.cc/150?img=29",
        alt: "Traveler avatar",
      },
      {
        id: "a3",
        imageUrl: "https://i.pravatar.cc/150?img=38",
        alt: "Traveler avatar",
      },
    ],
    stats: [
      { key: "duration", label: "3N / 4D", subLabel: "Duration" },
      { key: "reviews", label: "845+", subLabel: "Reviews" },
      { key: "activities", label: "Activities", subLabel: "River Rafting" },
      { key: "trusted", label: "Trusted", subLabel: "by 7K+ travelers" },
    ],
    priceCurrent: 10999,
    priceOriginal: 13999,
    discountPercent: 21,
    tags: [
      { key: "wellness", label: "Yoga" },
      { key: "adventure", label: "Rafting" },
      { key: "sightseeing", label: "Sightseeing" },
    ],
  },
  {
    id: "darjeeling",
    name: "Darjeeling",
    country: "India",
    description:
      "Misty tea gardens and a toy train winding through the hills — Darjeeling is the Himalayas, slowed down.",
    imageUrl: "https://picsum.photos/seed/darjeeling-tea/900/700",
    imageAlt: "Tea gardens with mountains in the background near Darjeeling",
    rating: 4.5,
    ratingLabel: "Very Good",
    reviewCount: 612,
    travelerCount: "4K+",
    travelerNote: "Rated for scenery",
    avatars: [
      {
        id: "a1",
        imageUrl: "https://i.pravatar.cc/150?img=8",
        alt: "Traveler avatar",
      },
      {
        id: "a2",
        imageUrl: "https://i.pravatar.cc/150?img=17",
        alt: "Traveler avatar",
      },
      {
        id: "a3",
        imageUrl: "https://i.pravatar.cc/150?img=25",
        alt: "Traveler avatar",
      },
    ],
    stats: [
      { key: "duration", label: "4N / 5D", subLabel: "Duration" },
      { key: "reviews", label: "612+", subLabel: "Reviews" },
      { key: "activities", label: "Activities", subLabel: "Sightseeing" },
      { key: "trusted", label: "Trusted", subLabel: "by 4K+ travelers" },
    ],
    priceCurrent: 15499,
    priceOriginal: 19499,
    discountPercent: 21,
    tags: [
      { key: "sightseeing", label: "Sightseeing" },
      { key: "trekking", label: "Trekking" },
      { key: "breakfast", label: "Breakfast" },
    ],
  },
  {
    id: "coorg",
    name: "Coorg",
    country: "India",
    description:
      "Coffee estates, waterfalls, and cool hill air — Coorg is Karnataka's answer to the Scottish highlands.",
    imageUrl: "https://picsum.photos/seed/coorg-coffee/900/700",
    imageAlt: "Coffee plantation in the misty hills of Coorg",
    badgeLabel: "TRENDING",
    rating: 4.6,
    ratingLabel: "Excellent",
    reviewCount: 703,
    travelerCount: "6K+",
    travelerNote: "Rated for nature",
    avatars: [
      {
        id: "a1",
        imageUrl: "https://i.pravatar.cc/150?img=40",
        alt: "Traveler avatar",
      },
      {
        id: "a2",
        imageUrl: "https://i.pravatar.cc/150?img=45",
        alt: "Traveler avatar",
      },
      {
        id: "a3",
        imageUrl: "https://i.pravatar.cc/150?img=48",
        alt: "Traveler avatar",
      },
    ],
    stats: [
      { key: "duration", label: "3N / 4D", subLabel: "Duration" },
      { key: "reviews", label: "703+", subLabel: "Reviews" },
      { key: "activities", label: "Activities", subLabel: "Wildlife" },
      { key: "trusted", label: "Trusted", subLabel: "by 6K+ travelers" },
    ],
    priceCurrent: 14299,
    priceOriginal: 17999,
    discountPercent: 21,
    tags: [
      { key: "wildlife", label: "Wildlife" },
      { key: "trekking", label: "Trekking" },
      { key: "breakfast", label: "Breakfast" },
    ],
  },
  {
    id: "varanasi",
    name: "Varanasi",
    country: "India",
    description:
      "Ghats lit by oil lamps on the banks of the Ganges — Varanasi is one of the world's oldest living cities.",
    imageUrl: "https://picsum.photos/seed/varanasi-ghats/900/700",
    imageAlt: "Ghats along the Ganges river in Varanasi at dusk",
    rating: 4.4,
    ratingLabel: "Very Good",
    reviewCount: 1327,
    travelerCount: "11K+",
    travelerNote: "Rated for culture",
    avatars: [
      {
        id: "a1",
        imageUrl: "https://i.pravatar.cc/150?img=2",
        alt: "Traveler avatar",
      },
      {
        id: "a2",
        imageUrl: "https://i.pravatar.cc/150?img=11",
        alt: "Traveler avatar",
      },
      {
        id: "a3",
        imageUrl: "https://i.pravatar.cc/150?img=19",
        alt: "Traveler avatar",
      },
    ],
    stats: [
      { key: "duration", label: "2N / 3D", subLabel: "Duration" },
      { key: "reviews", label: "1327+", subLabel: "Reviews" },
      { key: "activities", label: "Activities", subLabel: "Heritage" },
      { key: "trusted", label: "Trusted", subLabel: "by 11K+ travelers" },
    ],
    priceCurrent: 9499,
    priceOriginal: 11999,
    discountPercent: 21,
    tags: [
      { key: "heritage", label: "Heritage" },
      { key: "sightseeing", label: "Boat Ride" },
      { key: "nightlife", label: "Ganga Aarti" },
    ],
  },
];
