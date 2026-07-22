import { useNavigate } from "react-router-dom";
import { FEATURED_PACKAGES } from "../../data/packageData";
import PackageCard from "./PackageCard";
import "./FeaturedPackages.css";

/**
 * FeaturedPackages.jsx
 * -----------------------------------------------------------------------
 * Section wrapper for the holiday-package landing grid. Owns navigation
 * (routing/business logic, unchanged) and maps data onto <PackageCard>,
 * matching the same Section-wraps-Card pattern used by
 * HotelResultsSection / CabFleetSection / DestinationsSection.
 */
export default function FeaturedPackages({ packages = FEATURED_PACKAGES }) {
  const navigate = useNavigate();

  const handleView = (pkg) =>
    navigate(`/package/${pkg.id}`, {
      state: {
        title: `${pkg.destination} Package`,
        destination: pkg.destination,
        country: pkg.country,
        nights: pkg.nights,
        days: pkg.days,
        price: pkg.price,
      },
    });

  return (
    <section className="fpk-section">
      <div className="fpk-header">
        <div>
          <h2>Featured Holiday Packages</h2>
          <p>Handpicked deals across India and abroad, bundled and ready to book</p>
        </div>
        <a href="/packages" className="fpk-viewall">
          View all packages
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </a>
      </div>

      <div className="fpk-grid">
        {packages.map((pkg) => (
          <PackageCard key={pkg.id} pkg={pkg} onView={handleView} />
        ))}
      </div>
    </section>
  );
}
