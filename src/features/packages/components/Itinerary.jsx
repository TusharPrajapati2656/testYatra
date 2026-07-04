import React, { useState } from 'react';
import './Itinerary.css';

const Itinerary = ({ itinerary }) => {
  const [expandedDay, setExpandedDay] = useState(0);

  const toggleDay = (index) => {
    setExpandedDay(expandedDay === index ? null : index);
  };

  return (
    <div className="itinerary-container">
      <h2 className="itinerary-title">Detailed Itinerary</h2>
      
      <div className="days-list">
        {itinerary && itinerary.map((day, index) => (
          <div 
            key={index} 
            className={`day-card ${expandedDay === index ? 'expanded' : ''}`}
          >
            <div 
              className="day-header"
              onClick={() => toggleDay(index)}
            >
              <div className="day-number">
                Day {index + 1}
              </div>
              <div className="day-title">{day.title}</div>
              <span className="toggle-icon">
                {expandedDay === index ? '−' : '+'}
              </span>
            </div>

            {expandedDay === index && (
              <div className="day-details">
                <p className="day-description">{day.description}</p>
                
                <div className="activities">
                  <h4>Activities</h4>
                  <ul>
                    {day.activities && day.activities.map((activity, i) => (
                      <li key={i}>• {activity}</li>
                    ))}
                  </ul>
                </div>

                <div className="meals">
                  <strong>Meals:</strong> {day.meals || 'Breakfast, Dinner'}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Itinerary;