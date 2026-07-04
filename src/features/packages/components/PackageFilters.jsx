import React from 'react';
import './PackageFilters.css';

const PackageFilters = ({ filters, setFilters }) => {
  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: parseInt(value)
    }));
  };

  const handleDurationChange = (e) => {
    setFilters(prev => ({
      ...prev,
      duration: e.target.value
    }));
  };

  const handleSortChange = (e) => {
    setFilters(prev => ({
      ...prev,
      sortBy: e.target.value
    }));
  };

  const resetFilters = () => {
    setFilters({
      minPrice: 0,
      maxPrice: 100000,
      duration: 'all',
      sortBy: 'price-low'
    });
  };

  return (
    <div className="filters-sidebar">
      <div className="filters-header">
        <h3>Filters</h3>
        <button className="reset-btn" onClick={resetFilters}>
          Reset
        </button>
      </div>

      {/* Price Range */}
      <div className="filter-section">
        <h4>Price Range (₹)</h4>
        <div className="price-inputs">
          <input
            type="number"
            name="minPrice"
            value={filters.minPrice}
            onChange={handlePriceChange}
            placeholder="Min"
          />
          <span className="to">to</span>
          <input
            type="number"
            name="maxPrice"
            value={filters.maxPrice}
            onChange={handlePriceChange}
            placeholder="Max"
          />
        </div>
      </div>

      {/* Duration */}
      <div className="filter-section">
        <h4>Duration</h4>
        <select 
          value={filters.duration} 
          onChange={handleDurationChange}
          className="filter-select"
        >
          <option value="all">Any Duration</option>
          <option value="3-5">3-5 Days</option>
          <option value="6-8">6-8 Days</option>
          <option value="9+">9+ Days</option>
        </select>
      </div>

      {/* Sort By */}
      <div className="filter-section">
        <h4>Sort By</h4>
        <select 
          value={filters.sortBy} 
          onChange={handleSortChange}
          className="filter-select"
        >
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Customer Rating</option>
          <option value="duration">Duration</option>
        </select>
      </div>

      {/* Trip Type (Example) */}
      <div className="filter-section">
        <h4>Trip Type</h4>
        <div className="checkbox-group">
          <label>
            <input type="checkbox" /> Honeymoon
          </label>
          <label>
            <input type="checkbox" /> Family
          </label>
          <label>
            <input type="checkbox" /> Adventure
          </label>
          <label>
            <input type="checkbox" /> Luxury
          </label>
        </div>
      </div>
    </div>
  );
};

export default PackageFilters;