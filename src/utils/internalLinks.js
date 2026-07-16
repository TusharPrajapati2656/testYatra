/**
 * internalLinks.js (utils)
 * ---------------------------------------------------------------------
 * Pure, framework-agnostic helpers for working with internal-linking
 * data. No React/JSX here — keeps this logic independently testable and
 * reusable by non-hook consumers (e.g. a future sitemap generator).
 */

/**
 * Drops malformed entries and strips anything that isn't a same-origin
 * internal path. <Link> must never receive an external/absolute URL.
 * @param {Array<object>} links
 * @returns {Array<object>}
 */
export function sanitizeInternalLinks(links = []) {
  return links.filter(
    (link) =>
      link &&
      typeof link.to === "string" &&
      link.to.startsWith("/") &&
      typeof link.label === "string" &&
      link.label.trim().length > 0,
  );
}

/**
 * Returns at most `limit` links, preserving source order.
 * @param {Array<object>} links
 * @param {number} [limit] - falsy/omitted returns the full array
 */
export function limitLinks(links = [], limit) {
  if (!limit || limit <= 0 || limit >= links.length) return links;
  return links.slice(0, limit);
}

/**
 * Groups a flat link array by an arbitrary field (e.g. "type", "category").
 * @param {Array<object>} links
 * @param {string} key
 * @returns {Record<string, Array<object>>}
 */
export function groupLinksBy(links = [], key) {
  return links.reduce((groups, link) => {
    const groupKey = link?.[key] ?? "other";
    if (!groups[groupKey]) groups[groupKey] = [];
    groups[groupKey].push(link);
    return groups;
  }, {});
}

/**
 * Serialises a params object into a query string, skipping nullish/empty
 * values so callers never end up with "?from=&to=BOM".
 * @param {Record<string, string | number | undefined | null>} params
 * @returns {string} e.g. "from=DEL&to=BOM" (no leading "?")
 */
export function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    searchParams.set(key, String(value));
  });
  return searchParams.toString();
}

/**
 * Builds a flight-route "to" path dynamically, mirroring the shape
 * produced statically in data/internalLinks/flightRoutes.js. Lets pages
 * that already hold live from/to codes (e.g. Flight Results) link back
 * into a route landing page without duplicating query-building logic.
 * @param {string} fromCode
 * @param {string} toCode
 * @returns {string}
 */
export function buildFlightRoutePath(fromCode, toCode) {
  const query = buildQueryString({ from: fromCode, to: toCode });
  return query ? `/flights?${query}` : "/flights";
}

/**
 * Builds a cab-route "to" path dynamically. Mirrors
 * data/internalLinks/cabRoutes.js for pages with live from/to cities.
 * @param {string} fromCity
 * @param {string} toCity
 * @returns {string}
 */
export function buildCabRoutePath(fromCity, toCity) {
  const query = buildQueryString({ from: fromCity, to: toCity });
  return query ? `/cab-results?${query}` : "/cab-results";
}

/**
 * Builds a hotel-city "to" path dynamically. Mirrors
 * data/internalLinks/hotelCities.js for pages with a live city value.
 * @param {string} city
 * @returns {string}
 */
export function buildHotelCityPath(city) {
  const query = buildQueryString({ city });
  return query ? `/hotel-search-results?${query}` : "/hotel-search-results";
}

/**
 * Converts an arbitrary string into a URL/id-safe slug, e.g. for building
 * unique `aria-labelledby` ids from a section title.
 * @param {string} value
 * @returns {string}
 */
export function toSlug(value = "") {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
