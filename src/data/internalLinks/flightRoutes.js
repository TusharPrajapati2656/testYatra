/**
 * flightRoutes.js
 * ---------------------------------------------------------------------
 * Popular flight route pairs used to render crawlable "City A to City B
 * Flights" links (Home, Flight Results, Footer).
 *
 * `to` reuses the existing "/flights" results route and appends the pair
 * as query params — a unique, shareable URL without touching the
 * Results component's internal state contract.
 */

const buildFlightRouteLink = (fromCode, fromCity, toCode, toCity) => ({
  id: `${fromCode}-${toCode}`.toLowerCase(),
  fromCode,
  fromCity,
  toCode,
  toCity,
  label: `${fromCity} to ${toCity} Flights`,
  to: `/flights?from=${fromCode}&to=${toCode}`,
});

export const flightRoutes = [
  buildFlightRouteLink("DEL", "Delhi", "BOM", "Mumbai"),
  buildFlightRouteLink("BOM", "Mumbai", "DEL", "Delhi"),
  buildFlightRouteLink("DEL", "Delhi", "GOI", "Goa"),
  buildFlightRouteLink("BOM", "Mumbai", "GOI", "Goa"),
  buildFlightRouteLink("DEL", "Delhi", "BLR", "Bengaluru"),
  buildFlightRouteLink("BLR", "Bengaluru", "DEL", "Delhi"),
  buildFlightRouteLink("DEL", "Delhi", "MAA", "Chennai"),
  buildFlightRouteLink("BOM", "Mumbai", "BLR", "Bengaluru"),
  buildFlightRouteLink("DEL", "Delhi", "CCU", "Kolkata"),
  buildFlightRouteLink("DEL", "Delhi", "HYD", "Hyderabad"),
  buildFlightRouteLink("BOM", "Mumbai", "COK", "Kochi"),
  buildFlightRouteLink("DEL", "Delhi", "IXC", "Chandigarh"),
];
