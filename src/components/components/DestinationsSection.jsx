import { useState } from 'react';
import DestinationCard from './DestinationCard';
import ExploreFlightModal from './ExploreFlightModal';
import { useDestinations } from '../../hooks/useDestinations';
import './DestinationsSection.css';

/**
 * DestinationsSection.jsx
 * -----------------------------------------------------------------------
 * Landing-page section that renders popular flight destinations, backed by
 * GET /destinations/popular (falls back to the bundled catalogue when
 * unauthenticated or offline — see useDestinations).
 */
function DestinationsSection() {
  const destinationOptions = useDestinations();
  const [activeDestination, setActiveDestination] = useState(null);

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
            onExplore={setActiveDestination}
          />
        ))}
      </div>

      {activeDestination && (
        <ExploreFlightModal
          destination={activeDestination}
          onClose={() => setActiveDestination(null)}
        />
      )}
    </section>
  );
}

export default DestinationsSection;
