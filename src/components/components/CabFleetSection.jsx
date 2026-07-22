import CabCard from "./CabCard";
import { cabOptions } from "../../data/cabData";
import "./CabFleetSection.css";

/**
 * CabFleetSection.jsx
 * -----------------------------------------------------------------------
 * Landing-page section that renders the fleet of bookable cabs.
 * Swap `cabOptions` for a React Query hook (e.g. useCabsQuery()) once
 * the /api/v1/cabs endpoint is live — CabCard's contract stays the same.
 */
function CabFleetSection() {
  const handleBook = async (cab) => {
    const response = await fetch("/api/v1/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cabId: cab.id }),
    });

    if (!response.ok) {
      throw new Error("Could not confirm your booking. Please try again.");
    }
  };

  return (
    <section className="cab-fleet" aria-labelledby="cab-fleet-heading">
      <h2 id="cab-fleet-heading" className="cab-fleet__heading">
        Choose your ride
      </h2>
      <div className="cab-fleet__grid">
        {cabOptions.map((cab) => (
          <CabCard key={cab.id} cab={cab} onBook={handleBook} />
        ))}
      </div>
    </section>
  );
}
export default CabFleetSection;
