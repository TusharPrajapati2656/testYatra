import DestinationCard from './DestinationCard';
import { destinationOptions } from '../../data/destinationData';
import './DestinationsSection.css';

/**
 * DestinationsSection.jsx
 * -----------------------------------------------------------------------
 * Landing-page section that renders popular flight destinations.
 * Swap `destinationOptions` for a React Query hook (e.g. useDestinationsQuery())
 * once the /api/v1/destinations endpoint is live — DestinationCard's
 * contract stays the same.
 */
function DestinationsSection() {
  const handleExplore = async (destination) => {
    const params = new URLSearchParams({
      from: destination.originCode,
      to: destination.destinationCode,
    });
    const response = await fetch(`/api/v1/flights/search?${params.toString()}`);

    if (!response.ok) {
      throw new Error('Could not load flights. Please try again.');
    }
  };

  return (
    <section className="destinations" aria-labelledby="destinations-heading">
      <h2 id="destinations-heading" className="destinations__heading">
        Popular destinations
      </h2>

      <div className="destinations__grid">
        {destinationOptions.map((destination) => (
          <DestinationCard
            key={destination.id}
            destination={destination}
            onExplore={handleExplore}
          />
        ))}
      </div>
    </section>
  );
}

export default DestinationsSection;
