import React, { useState } from 'react';
import './BookingWizard.css';

const BookingWizard = ({ packageData, onBookingComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    travelers: [{ name: '', age: '' }],
    contact: { email: '', phone: '' },
    specialRequests: ''
  });

  const handleInputChange = (e, index = null) => {
    const { name, value } = e.target;
    
    if (name === 'name' || name === 'age') {
      const updatedTravelers = [...formData.travelers];
      updatedTravelers[index][name] = value;
      setFormData({ ...formData, travelers: updatedTravelers });
    } else {
      setFormData({
        ...formData,
        contact: {
          ...formData.contact,
          [name]: value
        }
      });
    }
  };

  const addTraveler = () => {
    setFormData({
      ...formData,
      travelers: [...formData.travelers, { name: '', age: '' }]
    });
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Here you can call API or context
    console.log('Booking Submitted:', { ...formData, package: packageData });
    onBookingComplete(formData);
  };

  return (
    <div className="booking-wizard">
      <div className="wizard-header">
        <h2>Complete Your Booking</h2>
        <div className="step-indicator">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`step-dot ${step === s ? 'active' : step > s ? 'completed' : ''}`}
            >
              {s}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Step 1: Traveler Details */}
        {step === 1 && (
          <div className="wizard-step">
            <h3>Traveler Information</h3>
            
            {formData.travelers.map((traveler, index) => (
              <div key={index} className="traveler-row">
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={traveler.name}
                  onChange={(e) => handleInputChange(e, index)}
                  required
                />
                <input
                  type="number"
                  name="age"
                  placeholder="Age"
                  value={traveler.age}
                  onChange={(e) => handleInputChange(e, index)}
                  required
                />
              </div>
            ))}

            <button type="button" className="add-btn" onClick={addTraveler}>
              + Add Another Traveler
            </button>
          </div>
        )}

        {/* Step 2: Contact Info */}
        {step === 2 && (
          <div className="wizard-step">
            <h3>Contact Details</h3>
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.contact.email}
              onChange={handleInputChange}
              required
            />
            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={formData.contact.phone}
              onChange={handleInputChange}
              required
            />
            <textarea
              name="specialRequests"
              placeholder="Special Requests (Optional)"
              value={formData.specialRequests}
              onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
            />
          </div>
        )}

        {/* Step 3: Review & Confirm */}
        {step === 3 && (
          <div className="wizard-step review-step">
            <h3>Review Your Booking</h3>
            <div className="review-summary">
              <p><strong>Package:</strong> {packageData?.title}</p>
              <p><strong>Travelers:</strong> {formData.travelers.length}</p>
              <p><strong>Email:</strong> {formData.contact.email}</p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="wizard-navigation">
          {step > 1 && (
            <button type="button" className="prev-btn" onClick={prevStep}>
              Previous
            </button>
          )}
          
          {step < 3 ? (
            <button type="button" className="next-btn" onClick={nextStep}>
              Continue
            </button>
          ) : (
            <button type="submit" className="confirm-btn">
              Confirm & Pay
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default BookingWizard;