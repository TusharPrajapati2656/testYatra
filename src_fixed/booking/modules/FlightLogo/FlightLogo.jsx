import { airlines } from "../../shared/bookingData";
import "./FlightLogo.css";

export default function FlightLogo({ flight }) {
  const a = airlines[flight.airline];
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
