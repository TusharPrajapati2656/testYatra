import { useMemo } from "react";
import {
  aboutLinks,
  productLinks,
  flightRoutes,
  cabRoutes,
  hotelCities,
  packageLinks,
  packageDestinationLinks,
  visaLinks,
  domesticAirlines,
  internationalAirlines,
  airports,
  travelGuides,
  supportLinks,
  corporateLinks,
} from "../data/internalLinks";
import {
  INTERNAL_LINK_SECTIONS,
  INTERNAL_LINK_SECTION_META,
  DEFAULT_LINK_LIMIT,
} from "../constants/internalLinkSections";
import { sanitizeInternalLinks, limitLinks } from "../utils/internalLinks";

/**
 * useInternalLinks.js
 * ---------------------------------------------------------------------
 * Resolves a section key (see constants/internalLinkSections.js) to its
 * data + display metadata. This is the ONLY place that maps a section
 * key to its underlying data source — components stay data-source
 * agnostic and only ever receive already-shaped props.
 */
const SECTION_DATA_MAP = {
  [INTERNAL_LINK_SECTIONS.ABOUT]: aboutLinks,
  [INTERNAL_LINK_SECTIONS.PRODUCTS]: productLinks,
  [INTERNAL_LINK_SECTIONS.FLIGHT_ROUTES]: flightRoutes,
  [INTERNAL_LINK_SECTIONS.CAB_ROUTES]: cabRoutes,
  [INTERNAL_LINK_SECTIONS.HOTEL_CITIES]: hotelCities,
  [INTERNAL_LINK_SECTIONS.PACKAGES]: packageLinks,
  [INTERNAL_LINK_SECTIONS.PACKAGE_DESTINATIONS]: packageDestinationLinks,
  [INTERNAL_LINK_SECTIONS.VISA]: visaLinks,
  [INTERNAL_LINK_SECTIONS.DOMESTIC_AIRLINES]: domesticAirlines,
  [INTERNAL_LINK_SECTIONS.INTERNATIONAL_AIRLINES]: internationalAirlines,
  [INTERNAL_LINK_SECTIONS.AIRPORTS]: airports,
  [INTERNAL_LINK_SECTIONS.TRAVEL_GUIDES]: travelGuides,
  [INTERNAL_LINK_SECTIONS.SUPPORT]: supportLinks,
  [INTERNAL_LINK_SECTIONS.CORPORATE]: corporateLinks,
};

/**
 * @param {string} sectionKey - one of INTERNAL_LINK_SECTIONS
 * @param {object} [options]
 * @param {number} [options.limit] - cap the number of links returned
 * @returns {{ title: string, description: string, links: Array<object>, isEmpty: boolean }}
 */
export function useInternalLinks(sectionKey, { limit } = {}) {
  return useMemo(() => {
    const rawLinks = SECTION_DATA_MAP[sectionKey] ?? [];
    const links = limitLinks(sanitizeInternalLinks(rawLinks), limit ?? DEFAULT_LINK_LIMIT);
    const meta = INTERNAL_LINK_SECTION_META[sectionKey] ?? { title: "", description: "" };

    return {
      title: meta.title,
      description: meta.description,
      links,
      isEmpty: links.length === 0,
    };
  }, [sectionKey, limit]);
}

/**
 * Batch variant of useInternalLinks for surfaces that render several
 * sections at once (e.g. the Footer). Avoids calling the hook in a loop,
 * which would violate the Rules of Hooks.
 * @param {string[]} sectionKeys
 * @param {object} [options]
 * @param {number} [options.limit]
 * @returns {Array<{ key: string, title: string, description: string, links: Array<object>, isEmpty: boolean }>}
 */
export function useInternalLinkGroups(sectionKeys = [], { limit } = {}) {
  return useMemo(
    () =>
      sectionKeys.map((sectionKey) => {
        const rawLinks = SECTION_DATA_MAP[sectionKey] ?? [];
        const links = limitLinks(sanitizeInternalLinks(rawLinks), limit ?? DEFAULT_LINK_LIMIT);
        const meta = INTERNAL_LINK_SECTION_META[sectionKey] ?? { title: "", description: "" };

        return {
          key: sectionKey,
          title: meta.title,
          description: meta.description,
          links,
          isEmpty: links.length === 0,
        };
      }),
    [sectionKeys, limit],
  );
}
