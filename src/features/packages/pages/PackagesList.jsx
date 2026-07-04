import React, { useState, useEffect } from 'react';
import PackageCard from '../components/PackageCard';
import PackageFilters from '../components/PackageFilters';
import './PackagesList.css';
const PackagesList = () => {
  const [packages, setPackages] = useState([]);
  const [filteredPackages, setFilteredPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: 100000,
    duration: 'all',
    sortBy: 'price-low'
  });

  // Mock Data (Replace with API call in real app)
  useEffect(() => {
    const mockData = [
      {
        id: 1,
        title: "Kerala Backwaters Honeymoon",
        location: "Alleppey, Kerala",
        duration: "5 Days 4 Nights",
        price: 28999,
        rating: 4.8,
        image: "https://via.placeholder.com/600x400?text=Kerala",
        highlights: ["Houseboat", "Ayurveda"]
      },
      {
        id: 2,
        title: "Himachal Adventure Trek",
        location: "Manali, Himachal",
        duration: "7 Days 6 Nights",
        price: 35999,
        rating: 4.6,
        image: "https://via.placeholder.com/600x400?text=Manali",
        highlights: ["Trekking", "Camping"]
      },
      // Add more mock packages...
    ];

    setPackages(mockData);
    setFilteredPackages(mockData);
    setLoading(false);
  }, []);

  const applyFilters = () => {
    let result = [...packages];

    // Price Filter
    result = result.filter(p => p.price >= filters.minPrice && p.price <= filters.maxPrice);

    // Duration Filter
    if (filters.duration !== 'all') {
      result = result.filter(p => p.duration.includes(filters.duration));
    }

    // Sorting
    if (filters.sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (filters.sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    setFilteredPackages(result);
  };

  useEffect(() => {
    applyFilters();
  }, [filters]);

  return (
    <div className="packages-list-page">
      <div className="page-header">
        <h1>Discover Holiday Packages</h1>
        <p>Handpicked experiences for your perfect getaway</p>
      </div>

      <div className="list-container">
        {/* Filters Sidebar */}
        <PackageFilters filters={filters} setFilters={setFilters} />

        {/* Results */}
        <div className="results-section">
          <div className="results-header">
            <p>Showing {filteredPackages.length} packages</p>
          </div>

          {loading ? (
            <div className="loader">Loading packages...</div>
          ) : (
            <div className="packages-grid">
              {filteredPackages.map(pkg => (
                <PackageCard
                  key={pkg.id}
                  {...pkg}
                  onViewDetails={() => window.location.href = `/packages/${pkg.id}`}
                />
              ))}
            </div>
          )}

          {filteredPackages.length === 0 && (
            <div className="no-results">
              No packages found matching your criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PackagesList;