/**
 * flights.data.js
 * ------------------------------------------------------------------
 * Source of truth for flight search results. In a real app this array
 * would come from a search/pricing API call that resolves to the same
 * shape — the UI layer (FlightCard) never needs to change.
 *
 * @typedef {Object} FlightAirline
 * @property {string} name          Display name, e.g. "IndiGo"
 * @property {string} code          IATA-style code, e.g. "6E"
 * @property {string} flightNumber  e.g. "6E 6114"
 * @property {string} colorKey      Key into AIRLINE_LOGO_COLORS (icon-maps.js)
 *
 * @typedef {Object} FlightEndpoint
 * @property {string} time         e.g. "06:10"
 * @property {string} airportCode  e.g. "DEL"
 * @property {string} terminal     e.g. "T2"
 * @property {string} city         e.g. "New Delhi"
 *
 * @typedef {Object} Flight
 * @property {string} id
 * @property {string} [badgeLabel]     Optional ribbon, e.g. "CHEAPEST FLIGHT"
 * @property {number} seatsLeft
 * @property {FlightAirline} airline
 * @property {FlightEndpoint} departure
 * @property {FlightEndpoint} arrival
 * @property {string} durationLabel    e.g. "2h 10m"
 * @property {string} stopLabel        e.g. "Non-stop" | "1 Stop · BLR"
 * @property {number} price            Per-adult fare in INR
 * @property {string} checkinBaggage   e.g. "15 kg"
 * @property {boolean} mealAvailable
 * @property {string} legroomLabel     e.g. "Good legroom"
 * @property {number} onTimePercent    0-100
 * @property {boolean} baggageIncluded
 * @property {boolean} freeCancellation
 */

/** @type {Flight[]} */
export const flights = [
  {
    id: "6e-6114",
    badgeLabel: "CHEAPEST FLIGHT",
    seatsLeft: 5,
    airline: { name: "IndiGo", code: "6E", flightNumber: "6E 6114", colorKey: "navy" },
    departure: { time: "06:10", airportCode: "DEL", terminal: "T2", city: "New Delhi" },
    arrival: { time: "08:20", airportCode: "BOM", terminal: "T1", city: "Mumbai" },
    durationLabel: "2h 10m",
    stopLabel: "Non-stop",
    price: 4899,
    checkinBaggage: "15 kg",
    mealAvailable: true,
    legroomLabel: "Good legroom",
    onTimePercent: 92,
    baggageIncluded: true,
    freeCancellation: true,
  },
  {
    id: "ai-2903",
    badgeLabel: "FASTEST",
    seatsLeft: 3,
    airline: { name: "Air India", code: "AI", flightNumber: "AI 2903", colorKey: "maroon" },
    departure: { time: "07:45", airportCode: "BOM", terminal: "T2", city: "Mumbai" },
    arrival: { time: "09:20", airportCode: "BLR", terminal: "T1", city: "Bengaluru" },
    durationLabel: "1h 35m",
    stopLabel: "Non-stop",
    price: 5799,
    checkinBaggage: "20 kg",
    mealAvailable: true,
    legroomLabel: "Standard legroom",
    onTimePercent: 88,
    baggageIncluded: true,
    freeCancellation: false,
  },
  {
    id: "uk-955",
    seatsLeft: 7,
    airline: { name: "Vistara", code: "UK", flightNumber: "UK 955", colorKey: "purple" },
    departure: { time: "11:20", airportCode: "DEL", terminal: "T3", city: "New Delhi" },
    arrival: { time: "15:05", airportCode: "BLR", terminal: "T1", city: "Bengaluru" },
    durationLabel: "3h 45m",
    stopLabel: "1 Stop · HYD",
    price: 6249,
    checkinBaggage: "20 kg",
    mealAvailable: true,
    legroomLabel: "Extra legroom",
    onTimePercent: 90,
    baggageIncluded: true,
    freeCancellation: true,
  },
  {
    id: "sg-8157",
    badgeLabel: "BEST VALUE",
    seatsLeft: 9,
    airline: { name: "SpiceJet", code: "SG", flightNumber: "SG 8157", colorKey: "crimson" },
    departure: { time: "13:05", airportCode: "HYD", terminal: "T1", city: "Hyderabad" },
    arrival: { time: "14:50", airportCode: "DEL", terminal: "T1", city: "New Delhi" },
    durationLabel: "1h 45m",
    stopLabel: "Non-stop",
    price: 3999,
    checkinBaggage: "15 kg",
    mealAvailable: false,
    legroomLabel: "Standard legroom",
    onTimePercent: 81,
    baggageIncluded: false,
    freeCancellation: false,
  },
  {
    id: "qp-1402",
    seatsLeft: 4,
    airline: { name: "Akasa Air", code: "QP", flightNumber: "QP 1402", colorKey: "amber" },
    departure: { time: "16:40", airportCode: "BLR", terminal: "T1", city: "Bengaluru" },
    arrival: { time: "19:10", airportCode: "GOI", terminal: "T1", city: "Goa" },
    durationLabel: "2h 30m",
    stopLabel: "Non-stop",
    price: 4550,
    checkinBaggage: "15 kg",
    mealAvailable: true,
    legroomLabel: "Good legroom",
    onTimePercent: 94,
    baggageIncluded: true,
    freeCancellation: true,
  },
  {
    id: "i5-2231",
    seatsLeft: 2,
    airline: { name: "AirAsia India", code: "I5", flightNumber: "I5 2231", colorKey: "red" },
    departure: { time: "05:55", airportCode: "MAA", terminal: "T1", city: "Chennai" },
    arrival: { time: "11:15", airportCode: "CCU", terminal: "T2", city: "Kolkata" },
    durationLabel: "5h 20m",
    stopLabel: "1 Stop · BLR",
    price: 7299,
    checkinBaggage: "15 kg",
    mealAvailable: false,
    legroomLabel: "Standard legroom",
    onTimePercent: 85,
    baggageIncluded: true,
    freeCancellation: false,
  },
  {
    id: "ix-1187",
    badgeLabel: "RECOMMENDED",
    seatsLeft: 6,
    airline: { name: "Air India Express", code: "IX", flightNumber: "IX 1187", colorKey: "teal" },
    departure: { time: "09:30", airportCode: "COK", terminal: "T1", city: "Kochi" },
    arrival: { time: "11:05", airportCode: "BOM", terminal: "T2", city: "Mumbai" },
    durationLabel: "1h 35m",
    stopLabel: "Non-stop",
    price: 5299,
    checkinBaggage: "20 kg",
    mealAvailable: true,
    legroomLabel: "Good legroom",
    onTimePercent: 91,
    baggageIncluded: true,
    freeCancellation: true,
  },
  {
    id: "6e-2045",
    seatsLeft: 8,
    airline: { name: "IndiGo", code: "6E", flightNumber: "6E 2045", colorKey: "navy" },
    departure: { time: "18:15", airportCode: "DEL", terminal: "T2", city: "New Delhi" },
    arrival: { time: "21:05", airportCode: "MAA", terminal: "T1", city: "Chennai" },
    durationLabel: "2h 50m",
    stopLabel: "Non-stop",
    price: 6099,
    checkinBaggage: "15 kg",
    mealAvailable: true,
    legroomLabel: "Standard legroom",
    onTimePercent: 93,
    baggageIncluded: true,
    freeCancellation: true,
  },
  {
    id: "uk-771",
    seatsLeft: 5,
    airline: { name: "Vistara", code: "UK", flightNumber: "UK 771", colorKey: "purple" },
    departure: { time: "20:10", airportCode: "CCU", terminal: "T2", city: "Kolkata" },
    arrival: { time: "00:55", airportCode: "DEL", terminal: "T3", city: "New Delhi" },
    durationLabel: "4h 45m",
    stopLabel: "1 Stop · BOM",
    price: 8499,
    checkinBaggage: "20 kg",
    mealAvailable: true,
    legroomLabel: "Extra legroom",
    onTimePercent: 89,
    baggageIncluded: true,
    freeCancellation: true,
  },
  {
    id: "sg-4410",
    seatsLeft: 3,
    airline: { name: "SpiceJet", code: "SG", flightNumber: "SG 4410", colorKey: "crimson" },
    departure: { time: "14:25", airportCode: "PNQ", terminal: "T1", city: "Pune" },
    arrival: { time: "16:15", airportCode: "DEL", terminal: "T1", city: "New Delhi" },
    durationLabel: "1h 50m",
    stopLabel: "Non-stop",
    price: 4750,
    checkinBaggage: "15 kg",
    mealAvailable: false,
    legroomLabel: "Standard legroom",
    onTimePercent: 86,
    baggageIncluded: false,
    freeCancellation: true,
  },
];
