import { airlines } from "../../shared/bookingData";
import { AIRLINE_LOGOS } from "../../../data/airlineLogos";
import "./FlightLogo.css";

export default function FlightLogo({ flight }) {
  // `airlines` only maps a handful of names for their brand color — any
  // other real airline (Vistara, Air India Express, Go First, international
  // carriers, ...) falls back to a generic badge instead of crashing.
  const a = airlines[flight.airline] || {
    code: flight.code || flight.airline?.slice(0, 2).toUpperCase() || "--",
    color: "#5c6b7a",
  };
  const logo = AIRLINE_LOGOS[flight.airline];
  return (
    <div className="sb-airline">
      {logo ? (
        <img src={logo} alt={flight.airline} className="sb-airline-logo-img" />
      ) : (
        <span style={{ background: a.color }}>{a.code}</span>
      )}
      <div>
        <b>{flight.airline}</b>
        {(flight.no || flight.flightNumber) && (
          <span className="sb-airline-flightno">{flight.no || flight.flightNumber}</span>
        )}
      </div>
    </div>
  );
}
