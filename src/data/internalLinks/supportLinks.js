/**
 * supportLinks.js
 * ---------------------------------------------------------------------
 * Customer support links, aligned with the existing Footer "Support"
 * column labels. `to` is served by the generic <InfoPage /> route
 * introduced in Part 4 (routes/internalLinksRoutes.jsx).
 */

export const supportLinks = [
  { id: "help-centre", label: "Help Centre", to: "/support/help-centre" },
  { id: "contact-us", label: "Contact Us", to: "/support/contact-us" },
  { id: "cancellation", label: "Cancellation", to: "/support/cancellation" },
  { id: "refund-status", label: "Refund Status", to: "/support/refund-status" },
  { id: "faqs", label: "FAQs", to: "/support/faqs" },
  { id: "travel-guidelines", label: "Travel Guidelines", to: "/support/travel-guidelines" },
];
