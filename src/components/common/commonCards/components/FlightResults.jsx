import { flights } from "../data/flights.data";
import FlightCard from "./FlightCard";
import "./FlightResults.css";

/**
 * FlightResults.jsx
 * ------------------------------------------------------------------
 * Renders all flight results. Flight cards are intentionally full
 * width (real search results aren't tiled side-by-side), so the CSS
 * Grid here is a single responsive column — it still centralises the
 * gap/alignment logic in one place instead of ad hoc margins per card.
 */
export default function FlightResults() {
  return (
    <section className="fl-results" aria-label="Flight search results">
      {flights.map((flight) => (
        <FlightCard key={flight.id} flight={flight} />
      ))}
    </section>
  );
}
