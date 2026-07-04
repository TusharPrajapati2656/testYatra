 import React from 'react';
import "../styles/PackageCard.css";

const PackageCard = ({ 
  title, 
  location, 
  duration, 
  price, 
  rating, 
  image, 
  onViewDetails 
}) => {
  return (
    <div className="package-card">
      <div className="package-image">
        <img src={image} alt={title} />
        <div className="rating">
          ⭐ {rating}
        </div>
      </div>

      <div className="package-content">
        <h3>{title}</h3>
        <p className="location">{location} • {duration}</p>

        <div className="price-section">
          <span className="price">₹{price}</span>
          <span className="per-person">per person</span>
        </div>

        <button 
          className="view-btn"
          onClick={onViewDetails}
        >
          View Details & Customize
        </button>
      </div>
    </div>
  );
};

export default PackageCard;
