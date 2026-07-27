import DestinationCard from './DestinationCard';
import { useDestinations } from '../../hooks/useDestinations';
import api from '../../services/api';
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

  const handleExplore = async (destination) => {
    await api.get('/flights/cities', {
      params: { query: destination.destinationCode },
    });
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
