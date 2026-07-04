import React, { useState } from 'react';
import '../styles/CustomizationPanel.css';

const CustomizationPanel = ({ basePrice, onProceed }) => {
  const [addons, setAddons] = useState([
    { id: 1, name: "Airport Pickup", price: 1200, selected: false },
    { id: 2, name: "Travel Insurance", price: 650, selected: false },
    { id: 3, name: "Sightseeing Guide", price: 2500, selected: false },
  ]);

  const toggleAddon = (id) => {
    setAddons(prev => prev.map(item => 
      item.id === id ? { ...item, selected: !item.selected } : item
    ));
  };

  const total = basePrice + addons
    .filter(item => item.selected)
    .reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="customization-panel">
      <h2>Customize Your Holiday</h2>

      <div className="addons-list">
        {addons.map(addon => (
          <div key={addon.id} className="addon-item">
            <label>
              <input
                type="checkbox"
                checked={addon.selected}
                onChange={() => toggleAddon(addon.id)}
              />
              <span>{addon.name}</span>
            </label>
            <span className="addon-price">+ ₹{addon.price}</span>
          </div>
        ))}
      </div>

      <div className="total-section">
        <strong>Total: ₹{total}</strong>
      </div>

      <button className="book-now-btn" onClick={() => onProceed(total)}>
        Proceed to Booking
      </button>
    </div>
  );
};

export default CustomizationPanel;