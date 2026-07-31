// Airline-industry traveller-count rules shared by the flight search bar's
// Traveller Selector: Adults 1-9, Children 0-9, Infants never more than
// Adults, and Adults+Children+Infants never above MAX_PASSENGERS.

export const MAX_PASSENGERS = 9;
export const MIN_ADULTS = 1;

// Which +/- buttons should be enabled right now, given the current counts.
export function getTravellerLimits({ adults, children, infants }) {
  const total = adults + children + infants;
  const atMax = total >= MAX_PASSENGERS;

  return {
    canIncreaseAdults: !atMax && adults < MAX_PASSENGERS,
    canDecreaseAdults: adults > MIN_ADULTS,
    canIncreaseChildren: !atMax,
    canDecreaseChildren: children > 0,
    // Infants can never outnumber adults (each infant travels on an adult's lap).
    canIncreaseInfants: !atMax && infants < adults,
    canDecreaseInfants: infants > 0,
  };
}

// One live, contextual message for whichever rule is currently binding —
// empty string when nothing needs explaining.
export function getTravellerMessage({ adults, children, infants }) {
  const total = adults + children + infants;
  if (total >= MAX_PASSENGERS) {
    return `Maximum ${MAX_PASSENGERS} travellers are allowed in one booking.`;
  }
  if (infants > 0 && infants >= adults) {
    return "Number of infants cannot exceed the number of adults.";
  }
  if (adults <= MIN_ADULTS) {
    return "At least 1 adult is required.";
  }
  return "";
}

// "2 Adults, 1 Child, 1 Infant" — used wherever the itemized breakdown (not
// just the total count) needs to be shown.
export function formatTravellerSummary({ adults, children, infants }) {
  const parts = [];
  if (adults) parts.push(`${adults} Adult${adults > 1 ? "s" : ""}`);
  if (children) parts.push(`${children} Child${children > 1 ? "ren" : ""}`);
  if (infants) parts.push(`${infants} Infant${infants > 1 ? "s" : ""}`);
  return parts.join(", ") || "0 Travellers";
}

// Pure reducer for a single +/- click — the same rules getTravellerLimits
// gates the buttons with, applied here so an invalid state can't slip
// through even if a caller doesn't check the limits first. Shared by the
// search bar's Traveller Selector (useFlightSearch) and the Explore-Flights
// popup so the two never drift out of sync on these rules.
export function applyTravellerDelta(prev, type, delta) {
  const total = prev.adults + prev.children + prev.infants;

  if (delta > 0) {
    if (total >= MAX_PASSENGERS) return prev;
    if (type === "adults" && prev.adults >= MAX_PASSENGERS) return prev;
    if (type === "infants" && prev.infants >= prev.adults) return prev;
    return { ...prev, [type]: prev[type] + 1 };
  }

  if (type === "adults") {
    if (prev.adults <= MIN_ADULTS) return prev;
    const adults = prev.adults - 1;
    // Infants ride on an adult's lap — never let one outnumber the other
    // once an adult is removed (e.g. 1 Adult + 2 Infants is invalid).
    const infants = Math.min(prev.infants, adults);
    return { ...prev, adults, infants };
  }

  return { ...prev, [type]: Math.max(0, prev[type] - 1) };
}
