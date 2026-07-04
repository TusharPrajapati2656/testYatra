import React, { useState } from 'react';
import CustomizationPanel from '../components/CustomizationPanel';
import Itinerary from '../components/Itinerary';
import Gallery from '../components/Gallery';
import '../styles/PackageDetail.css';

const PackageDetail = ({ packageData }) => {
  const [activeTab, setActiveTab] = useState('overview');

  if (!packageData) {
    return <div className="loading">Loading package details...</div>;
  }

  return (
    <div className="package-detail">
      <div className="detail-hero">
        <Gallery images={packageData.images} />
        <div className="hero-content">
          <h1>{packageData.title}</h1>
          <p className="subtitle">{packageData.location} • {packageData.duration}</p>
          <div className="price-tag">
            Starting from <strong>₹{packageData.price}</strong> / person
          </div>
        </div>
      </div>

      <div className="detail-container">
        {/* Tabs */}
        <div className="tabs">
          <button 
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`tab-btn ${activeTab === 'itinerary' ? 'active' : ''}`}
            onClick={() => setActiveTab('itinerary')}
          >
            Itinerary
          </button>
          <button 
            className={`tab-btn ${activeTab === 'inclusions' ? 'active' : ''}`}
            onClick={() => setActiveTab('inclusions')}
          >
            Inclusions
          </button>
        </div>

        {/* Content Area */}
        <div className="detail-content">
          {activeTab === 'overview' && (
            <div className="overview">
              <p>{packageData.description}</p>
              <div className="highlights">
                <h3>Highlights</h3>
                <ul>
                  {packageData.highlights?.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'itinerary' && (
            <Itinerary itinerary={packageData.itinerary} />
          )}

          {activeTab === 'inclusions' && (
            <div className="inclusions">
              <h3>Inclusions</h3>
              <ul className="inclusion-list">
                {packageData.inclusions?.map((inc, i) => (
                  <li key={i}>✅ {inc}</li>
                ))}
              </ul>
              <h3>Exclusions</h3>
              <ul className="exclusion-list">
                {packageData.exclusions?.map((exc, i) => (
                  <li key={i}>❌ {exc}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sidebar Customization */}
        <div className="sidebar">
          <CustomizationPanel 
            basePrice={packageData.price} 
            onProceed={(total) => {
              console.log('Proceeding with total:', total);
              // Navigate to booking or open modal
            }} 
          />
        </div>
      </div>
    </div>
  );
};

export default PackageDetail;