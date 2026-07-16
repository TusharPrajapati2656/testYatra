import InfoPage from "../modules/InfoPage/InfoPage";
import GuidePage from "../modules/GuidePage/GuidePage";
import { INTERNAL_LINK_SECTIONS } from "../../../constants/internalLinkSections";

/**
 * internalLinksRoutes.jsx
 * ---------------------------------------------------------------------
 * Registers the small set of NEW routes required by the internal-linking
 * system — one generic <InfoPage /> serves every About/Support/Corporate
 * link, and one generic <GuidePage /> serves the Travel Guides listing +
 * detail pages. Every other internal link (flights, cabs, hotels,
 * packages, visa, airlines, airports) reuses routes that already exist
 * elsewhere in the app and needs no entry here.
 *
 * Follows the same getXRoutes() factory pattern as
 * pages/Visa/routes/visaRoutes.jsx and pages/Cab/routes/cabRoutes.jsx so
 * it plugs into BookingApp.jsx identically.
 */
export const getInternalLinksRoutes = () => [
  // --- About / Company -----------------------------------------------
  {
    path: "/about-us",
    element: <InfoPage category="about" slug="about-us" relatedSection={INTERNAL_LINK_SECTIONS.PRODUCTS} />,
  },
  {
    path: "/careers",
    element: <InfoPage category="about" slug="careers" relatedSection={INTERNAL_LINK_SECTIONS.PRODUCTS} />,
  },
  {
    path: "/our-partners",
    element: <InfoPage category="about" slug="our-partners" relatedSection={INTERNAL_LINK_SECTIONS.PRODUCTS} />,
  },
  {
    path: "/press",
    element: <InfoPage category="about" slug="press" relatedSection={INTERNAL_LINK_SECTIONS.ABOUT} />,
  },
  {
    path: "/investor-relations",
    element: <InfoPage category="about" slug="investor-relations" relatedSection={INTERNAL_LINK_SECTIONS.ABOUT} />,
  },

  // --- Support ----------------------------------------------------------
  {
    path: "/support/:slug",
    element: <InfoPage category="support" relatedSection={INTERNAL_LINK_SECTIONS.PRODUCTS} />,
  },

  // --- Corporate ----------------------------------------------------------
  {
    path: "/corporate/:slug",
    element: <InfoPage category="corporate" relatedSection={INTERNAL_LINK_SECTIONS.SUPPORT} />,
  },

  // --- Travel Guides (listing + detail share one component) -----------
  {
    path: "/travel-guides",
    element: <GuidePage />,
  },
  {
    path: "/travel-guides/:slug",
    element: <GuidePage />,
  },
];
