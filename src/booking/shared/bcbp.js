// IATA Resolution 792 — Bar Coded Boarding Pass (BCBP), "Type M" mandatory
// item set. This is the exact data format real airlines encode into a
// PDF417 barcode on a boarding pass, built here from this booking's real
// fields (passenger name, PNR, route, airline/flight number, date, cabin,
// seat). A few positions are structurally mandatory by the format itself
// but have no real-world source on this app (check-in sequence number,
// passenger status) — those use documented placeholder values; they're
// invisible to a human reading the ticket, only present so the barcode
// payload is syntactically valid.
// Matches the exact labels the cabin-class picker offers (CabinClass.jsx),
// which is what `search.cabin` actually holds — not the backend's
// CABIN_CLASS_CODE key spelling (that one drops the space, e.g. "PremiumEconomy").
const COMPARTMENT_CODE = {
  Economy: "Y",
  "Premium Economy": "W",
  Business: "C",
  "First Class": "F",
};

const padRight = (value, len) =>
  (value ?? "").toString().toUpperCase().slice(0, len).padEnd(len, " ");

const padLeftZero = (value, len) =>
  (value ?? "").toString().slice(0, len).padStart(len, "0");

// Day-of-year, 3 digits — the date field BCBP actually uses (no year, since
// a boarding pass is only ever valid for one calendar year at a time).
const julianDayOfYear = (isoDate) => {
  if (!isoDate) return "001";
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "001";
  const start = new Date(d.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((d - start) / 86400000);
  return padLeftZero(dayOfYear, 3);
};

export const buildBcbpString = ({
  title,
  first,
  last,
  pnr,
  from,
  to,
  airlineCode,
  flightNumber,
  date,
  cabin,
  seatRow,
  seatColumn,
  sequence = 1,
}) => {
  const name = padRight(
    `${last || "GUEST"}/${first || "TRAVELLER"}${title ? title.toUpperCase() : ""}`,
    20,
  );
  const pnrField = padRight(pnr, 7);
  const fromField = padRight(from, 3);
  const toField = padRight(to, 3);
  const carrierField = padRight(airlineCode, 3);
  const flightField = padLeftZero(String(flightNumber || "").replace(/\D/g, ""), 4) + " ";
  const dateField = julianDayOfYear(date);
  const compartment = COMPARTMENT_CODE[cabin] || "Y";
  const seatField = seatRow ? `${padLeftZero(seatRow, 3)}${(seatColumn || "").toUpperCase()}` : "    ";
  const sequenceField = padLeftZero(sequence, 4) + " ";
  const passengerStatus = "1"; // "1" = document checked, not yet boarded

  return (
    "M1" +
    name +
    "E" + // Electronic Ticket Indicator — this app is fully e-ticket
    pnrField +
    fromField +
    toField +
    carrierField +
    " " +
    flightField +
    dateField +
    compartment +
    seatField +
    sequenceField +
    passengerStatus +
    "00" // field size of the (unused) conditional/variable section
  );
};
