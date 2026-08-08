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

export function limitLinks(links = [], limit) {
  if (!limit || limit <= 0 || limit >= links.length) return links;
  return links.slice(0, limit);
}

export function groupLinksBy(links = [], key) {
  return links.reduce((groups, link) => {
    const groupKey = link?.[key] ?? "other";
    if (!groups[groupKey]) groups[groupKey] = [];
    groups[groupKey].push(link);
    return groups;
  }, {});
}

export function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    searchParams.set(key, String(value));
  });
  return searchParams.toString();
}

export function buildFlightRoutePath(fromCode, toCode) {
  const query = buildQueryString({ from: fromCode, to: toCode });
  return query ? `/flights?${query}` : "/flights";
}

export function buildCabRoutePath(fromCity, toCity) {
  const query = buildQueryString({ from: fromCity, to: toCity });
  return query ? `/cab-results?${query}` : "/cab-results";
}

export function buildHotelCityPath(city) {
  const query = buildQueryString({ city });
  return query ? `/hotel-search-results?${query}` : "/hotel-search-results";
}

export function toSlug(value = "") {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
