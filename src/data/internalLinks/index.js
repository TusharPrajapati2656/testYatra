/**
 * index.js
 * ---------------------------------------------------------------------
 * Barrel export for the internal-linking data layer. Import from here
 * (e.g. `import { flightRoutes, hotelCities } from "data/internalLinks"`)
 * instead of reaching into individual files, so consumers stay decoupled
 * from the on-disk file layout.
 */

export { aboutLinks } from "./aboutLinks";
export { productLinks } from "./productLinks";
export { flightRoutes } from "./flightRoutes";
export { cabRoutes } from "./cabRoutes";
export { hotelCities } from "./hotelCities";
export { packageLinks, packageDestinationLinks } from "./packageLinks";
export { visaLinks } from "./visaLinks";
export { domesticAirlines, internationalAirlines, airlines } from "./airlines";
export { airports } from "./airports";
export { travelGuides } from "./travelGuides";
export { supportLinks } from "./supportLinks";
export { corporateLinks } from "./corporateLinks";
