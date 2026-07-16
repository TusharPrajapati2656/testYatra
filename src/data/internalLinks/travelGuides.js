/**
 * travelGuides.js
 * ---------------------------------------------------------------------
 * Travel guide / article links. `to` is served by the generic
 * <GuidePage /> route introduced in Part 4
 * (routes/internalLinksRoutes.jsx).
 */

const buildGuideLink = (slug, title, category) => ({
  id: slug,
  slug,
  title,
  category,
  label: title,
  to: `/travel-guides/${slug}`,
});

export const travelGuides = [
  buildGuideLink("best-time-to-visit-goa", "Best Time to Visit Goa", "Destination Guide"),
  buildGuideLink("kerala-backwaters-guide", "Kerala Backwaters Travel Guide", "Destination Guide"),
  buildGuideLink("visa-free-countries-for-indians", "Visa-Free Countries for Indians", "Visa Guide"),
  buildGuideLink("cabin-baggage-rules-india", "Cabin Baggage Rules in India", "Flight Guide"),
  buildGuideLink("first-time-international-travel-checklist", "First-Time International Travel Checklist", "Travel Tips"),
  buildGuideLink("budget-honeymoon-destinations", "Budget Honeymoon Destinations", "Destination Guide"),
];
