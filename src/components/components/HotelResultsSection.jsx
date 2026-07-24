import HotelCard from './HotelCard';
import { hotelOptions } from '../../data/hotelData';
import './HotelResultsSection.css';

/**
 * HotelResultsSection.jsx
 * -----------------------------------------------------------------------
 * Landing-page section that renders the hotel result grid.
 * Swap `hotelOptions` for a React Query hook (e.g. useHotelsQuery()) once
 * the /api/v1/hotels endpoint is live — HotelCard's contract stays the same.
 */
function HotelResultsSection() {
  const handleSelect = async (hotel) => {
    const response = await fetch(`/api/v1/hotels/${hotel.id}/deal`);

    if (!response.ok) {
      throw new Error('Could not load this deal. Please try again.');
    }
  };

  return (
    <section className="hotel-results" aria-labelledby="hotel-results-heading">
      <h2 id="hotel-results-heading" className="hotel-results__heading">
        Stays we recommend
      </h2>

      <div className="hotel-results__grid">
        {hotelOptions.map((hotel) => (
          <HotelCard key={hotel.id} hotel={hotel} onSelect={handleSelect} />
        ))}
      </div>
    </section>
  );
}

export default HotelResultsSection;
