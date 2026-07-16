/**
 * aboutLinks.js
 * ---------------------------------------------------------------------
 * Static link catalogue for the "About / Company" SEO section.
 * Consumed by <InternalLinkSection /> and <FooterLinks />.
 *
 * `to` targets are served by the generic <InfoPage /> route introduced
 * in Part 4 (routes/internalLinksRoutes.jsx) — no existing route is
 * modified by this file.
 */

export const aboutLinks = [
  { id: "about-us", label: "About Us", to: "/about-us" },
  { id: "careers", label: "Careers", to: "/careers" },
  { id: "our-partners", label: "Our Partners", to: "/our-partners" },
  { id: "travel-blog", label: "Travel Blog", to: "/travel-guides" },
  { id: "press", label: "Press", to: "/press" },
  { id: "investor-relations", label: "Investor Relations", to: "/investor-relations" },
];
