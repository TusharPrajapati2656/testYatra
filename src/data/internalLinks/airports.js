/**
 * airports.js
 * ---------------------------------------------------------------------
 * Popular airport links. `to` reuses the existing "/flights" results
 * route filtered by destination airport code.
 */

const buildAirportLink = (code, city, name) => ({
  id: code.toLowerCase(),
  code,
  city,
  name,
  label: `${city} (${code}) Airport`,
  to: `/flights?to=${code}`,
});

export const airports = [
  buildAirportLink("DEL", "Delhi", "Indira Gandhi International Airport"),
  buildAirportLink("BOM", "Mumbai", "Chhatrapati Shivaji Maharaj International Airport"),
  buildAirportLink("BLR", "Bengaluru", "Kempegowda International Airport"),
  buildAirportLink("MAA", "Chennai", "Chennai International Airport"),
  buildAirportLink("CCU", "Kolkata", "Netaji Subhas Chandra Bose International Airport"),
  buildAirportLink("HYD", "Hyderabad", "Rajiv Gandhi International Airport"),
  buildAirportLink("COK", "Kochi", "Cochin International Airport"),
  buildAirportLink("GOI", "Goa", "Goa International Airport"),
  buildAirportLink("PNQ", "Pune", "Pune Airport"),
  buildAirportLink("AMD", "Ahmedabad", "Sardar Vallabhbhai Patel International Airport"),
];
