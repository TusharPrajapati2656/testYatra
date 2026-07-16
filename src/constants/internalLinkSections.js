/**
 * internalLinkSections.js
 * ---------------------------------------------------------------------
 * Single source of truth for every internal-linking "section" the app
 * can render (heading, description, section key). Components and hooks
 * reference these keys instead of hardcoding strings, so a heading/copy
 * change never requires touching UI or logic code.
 */

/** Canonical keys — pass these to useInternalLinks(sectionKey). */
export const INTERNAL_LINK_SECTIONS = Object.freeze({
  ABOUT: "about",
  PRODUCTS: "products",
  FLIGHT_ROUTES: "flightRoutes",
  CAB_ROUTES: "cabRoutes",
  HOTEL_CITIES: "hotelCities",
  PACKAGES: "packages",
  PACKAGE_DESTINATIONS: "packageDestinations",
  VISA: "visa",
  DOMESTIC_AIRLINES: "domesticAirlines",
  INTERNATIONAL_AIRLINES: "internationalAirlines",
  AIRPORTS: "airports",
  TRAVEL_GUIDES: "travelGuides",
  SUPPORT: "support",
  CORPORATE: "corporate",
});

/** Display metadata per section — consumed by <InternalLinkSection />. */
export const INTERNAL_LINK_SECTION_META = Object.freeze({
  [INTERNAL_LINK_SECTIONS.ABOUT]: {
    title: "About YatraB2B",
    description: "Learn more about our company, careers and partners.",
  },
  [INTERNAL_LINK_SECTIONS.PRODUCTS]: {
    title: "Our Products",
    description: "Everything you need to plan and book a trip, in one place.",
  },
  [INTERNAL_LINK_SECTIONS.FLIGHT_ROUTES]: {
    title: "Popular Flight Routes",
    description: "Frequently booked domestic flight routes.",
  },
  [INTERNAL_LINK_SECTIONS.CAB_ROUTES]: {
    title: "Popular Cab Routes",
    description: "Outstation cab routes travellers book the most.",
  },
  [INTERNAL_LINK_SECTIONS.HOTEL_CITIES]: {
    title: "Popular Hotel Cities",
    description: "Top destinations to find great hotel deals.",
  },
  [INTERNAL_LINK_SECTIONS.PACKAGES]: {
    title: "Popular Holiday Packages",
    description: "Curated holiday packages loved by our travellers.",
  },
  [INTERNAL_LINK_SECTIONS.PACKAGE_DESTINATIONS]: {
    title: "Holiday Packages by Destination",
    description: "Browse holiday packages by your dream destination.",
  },
  [INTERNAL_LINK_SECTIONS.VISA]: {
    title: "Popular Visa Destinations",
    description: "Apply for a visa to these trending destinations.",
  },
  [INTERNAL_LINK_SECTIONS.DOMESTIC_AIRLINES]: {
    title: "Domestic Airlines",
    description: "Book flights across India's leading domestic airlines.",
  },
  [INTERNAL_LINK_SECTIONS.INTERNATIONAL_AIRLINES]: {
    title: "International Airlines",
    description: "Fly with the world's leading international airlines.",
  },
  [INTERNAL_LINK_SECTIONS.AIRPORTS]: {
    title: "Popular Airports",
    description: "Find flights to and from India's busiest airports.",
  },
  [INTERNAL_LINK_SECTIONS.TRAVEL_GUIDES]: {
    title: "Travel Guides",
    description: "Handy guides to help you plan a smoother trip.",
  },
  [INTERNAL_LINK_SECTIONS.SUPPORT]: {
    title: "Customer Support",
    description: "Get help with your bookings, cancellations and refunds.",
  },
  [INTERNAL_LINK_SECTIONS.CORPORATE]: {
    title: "Corporate Travel",
    description: "Travel management solutions for businesses.",
  },
});

/** Default number of links shown by a "Popular X" widget before "View all". */
export const DEFAULT_LINK_LIMIT = 8;
