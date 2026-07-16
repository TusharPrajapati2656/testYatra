/**
 * packageLinks.js
 * ---------------------------------------------------------------------
 * Popular holiday package links.
 *
 * `packageLinks` reuses REAL package ids from
 * `pages/Package/shared/packageData.js` and the existing "/package/:id"
 * route (no new route required).
 *
 * `packageDestinationLinks` is a destination-led browsing entry point
 * that reuses the existing "/packages" listing route.
 */

const buildPackageLink = (packageId, title) => ({
  id: packageId,
  packageId,
  label: title,
  to: `/package/${packageId}`,
});

export const packageLinks = [
  buildPackageLink("goa-beach-escape", "Goa Beach Escape Package"),
  buildPackageLink("bali-honeymoon", "Bali Honeymoon Package"),
  buildPackageLink("manali-snow", "Manali Snow Package"),
];

const buildPackageDestinationLink = (destination) => ({
  id: `packages-${destination.toLowerCase().replace(/\s+/g, "-")}`,
  destination,
  label: `${destination} Holiday Packages`,
  to: `/packages?destination=${encodeURIComponent(destination)}`,
});

export const packageDestinationLinks = [
  buildPackageDestinationLink("Goa"),
  buildPackageDestinationLink("Kerala"),
  buildPackageDestinationLink("Bali"),
  buildPackageDestinationLink("Manali"),
  buildPackageDestinationLink("Dubai"),
  buildPackageDestinationLink("Thailand"),
];
