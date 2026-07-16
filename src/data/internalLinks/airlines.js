/**
 * airlines.js
 * ---------------------------------------------------------------------
 * Domestic and international airline links, split for the "Domestic
 * Airlines" / "International Airlines" SEO sections. `to` reuses the
 * existing "/flights" results route filtered by airline code.
 */

const buildAirlineLink = (code, name, type) => ({
  id: code.toLowerCase(),
  code,
  name,
  type, // "domestic" | "international"
  label: `${name} Flights`,
  to: `/flights?airline=${code}`,
});

export const domesticAirlines = [
  buildAirlineLink("AI", "Air India", "domestic"),
  buildAirlineLink("6E", "IndiGo", "domestic"),
  buildAirlineLink("SG", "SpiceJet", "domestic"),
  buildAirlineLink("UK", "Vistara", "domestic"),
  buildAirlineLink("G8", "Go First", "domestic"),
  buildAirlineLink("I5", "AirAsia India", "domestic"),
];

export const internationalAirlines = [
  buildAirlineLink("EK", "Emirates", "international"),
  buildAirlineLink("QR", "Qatar Airways", "international"),
  buildAirlineLink("SQ", "Singapore Airlines", "international"),
  buildAirlineLink("LH", "Lufthansa", "international"),
  buildAirlineLink("BA", "British Airways", "international"),
  buildAirlineLink("EY", "Etihad Airways", "international"),
];

export const airlines = [...domesticAirlines, ...internationalAirlines];
