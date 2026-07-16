/**
 * cabRoutes.js
 * ---------------------------------------------------------------------
 * Popular outstation/city cab routes. `to` reuses the existing
 * "/cab-results" route with the pair encoded as query params.
 */

const buildCabRouteLink = (fromCity, toCity, distanceKm) => ({
  id: `${fromCity}-${toCity}`.toLowerCase().replace(/\s+/g, "-"),
  fromCity,
  toCity,
  distanceKm,
  label: `${fromCity} to ${toCity} Cabs`,
  to: `/cab-results?from=${encodeURIComponent(fromCity)}&to=${encodeURIComponent(toCity)}`,
});

export const cabRoutes = [
  buildCabRouteLink("Delhi", "Agra", 233),
  buildCabRouteLink("Delhi", "Jaipur", 281),
  buildCabRouteLink("Mumbai", "Pune", 149),
  buildCabRouteLink("Mumbai", "Lonavala", 83),
  buildCabRouteLink("Bengaluru", "Mysuru", 143),
  buildCabRouteLink("Chennai", "Pondicherry", 170),
  buildCabRouteLink("Delhi", "Chandigarh", 243),
  buildCabRouteLink("Kochi", "Munnar", 130),
];
