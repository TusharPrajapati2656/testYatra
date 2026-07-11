import { destinations } from "../data/destinations.data";
import DestinationCard from "./DestinationCard";
import "./DestinationsGrid.css";

/**
 * DestinationsGrid.jsx
 * ------------------------------------------------------------------
 * Lays out all destination cards with native CSS Grid. Column count
 * scales with viewport width; cards remain a consistent width and
 * gutter regardless of how many render per row.
 */
export default function DestinationsGrid() {
  return (
    <section className="dc-grid" aria-label="Popular destinations">
      {destinations.map((destination) => (
        <DestinationCard key={destination.id} destination={destination} />
      ))}
    </section>
  );
}
