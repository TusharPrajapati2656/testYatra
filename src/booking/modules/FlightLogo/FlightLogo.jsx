import { airlines } from "../../shared/bookingData";
import "./FlightLogo.css";

export default function FlightLogo({ flight }) {
  // `airlines` only maps a handful of names for their brand color — any
  // other real airline (Vistara, Air India Express, Go First, international
  // carriers, ...) falls back to a generic badge instead of crashing.
  const a = airlines[flight.airline] || {
    code: flight.code || flight.airline?.slice(0, 2).toUpperCase() || "--",
    color: "#5c6b7a",
  };
  return (
    <div className="sb-airline">
      <span style={{ background: a.color }}>{a.code}</span>
      <div>
        <b>{flight.airline}</b>
        <small>{flight.no}</small>
      </div>
    </div>
  );
}
