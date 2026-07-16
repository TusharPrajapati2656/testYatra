/**
 * productLinks.js
 * ---------------------------------------------------------------------
 * Core product/vertical links (flights, hotels, packages, cabs, visa).
 * Every `to` value reuses an EXISTING route already registered in the
 * app — no new routing is required for this file.
 */

export const productLinks = [
  { id: "flights", label: "Flights", to: "/" },
  { id: "hotels", label: "Hotels", to: "/hotels" },
  { id: "holiday-packages", label: "Holiday Packages", to: "/packages" },
  { id: "cabs", label: "Cabs", to: "/cabs" },
  { id: "visa-services", label: "Visa Services", to: "/visa" },
];
