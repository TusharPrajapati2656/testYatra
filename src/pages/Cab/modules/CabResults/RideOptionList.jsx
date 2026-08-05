import { useState, useCallback } from "react";
const REAL_CAB_PHOTOS = {
  suv: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80",
  luxury: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80",
  sedan: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&auto=format&fit=crop&q=80",
  mini: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop&q=80",
};

import "./RideOptionList.css";

const RIDE_OPTIONS = [
  {
    id: "mini",
    name: "Mini",
    tag: "Recommended",
    image: REAL_CAB_PHOTOS.mini,
    models: "Maruti Swift Dzire or similar",
    seats: 4,
    bags: 2,
    ac: true,
    etaMinutes: 20,
    tagline: "Best for small groups",
    fare: 1199,
  },
  {
    id: "sedan",
    name: "Sedan",
    tag: null,
    image: REAL_CAB_PHOTOS.sedan,
    models: "Honda Amaze / Toyota Etios or similar",
    seats: 4,
    bags: 3,
    ac: true,
    etaMinutes: 20,
    tagline: "Comfortable for city travel",
    fare: 1499,
  },
  {
    id: "suv",
    name: "SUV",
    tag: null,
    image: REAL_CAB_PHOTOS.suv,
    models: "Maruti Ertiga / Toyota Innova or similar",
    seats: 6,
    bags: 4,
    ac: true,
    etaMinutes: 25,
    tagline: "Spacious for families",
    fare: 2099,
  },
  {
    id: "luxury",
    name: "Luxury",
    tag: null,
    image: REAL_CAB_PHOTOS.luxury,
    models: "Toyota Camry / Skoda Superb or similar",
    seats: 4,
    bags: 2,
    ac: true,
    etaMinutes: 20,
    tagline: "Premium experience",
    fare: 2999,
  },
];

/* ------------------------------------------------------------------ */
/*  Utilities                                                          */
/* ------------------------------------------------------------------ */

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const formatFare = (value) => currencyFormatter.format(value);

/* ------------------------------------------------------------------ */
/*  Icons (inline SVG — no external icon dependency)                   */
/* ------------------------------------------------------------------ */

const IconUser = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <circle cx="12" cy="8" r="3.4" stroke="currentColor" strokeWidth="2" />
    <path
      d="M4.5 20c1-4 4-6.2 7.5-6.2s6.5 2.2 7.5 6.2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const IconBag = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <rect
      x="4"
      y="8"
      width="16"
      height="12"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="M9 8V5.5A1.5 1.5 0 0110.5 4h3A1.5 1.5 0 0115 5.5V8"
      stroke="currentColor"
      strokeWidth="1.8"
    />
  </svg>
);

const IconSnowflake = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <path
      d="M12 2v20M4.9 5l14.2 14M4.9 19L19.1 5M2 12h20M6 8l-3-1M6 8l1-3M18 16l3 1M18 16l-1 3M18 8l3-1M18 8l-1-3M6 16l-3 1M6 16l1 3"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const IconClock = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
    <path
      d="M12 7v5l3.5 2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IconChevronDown = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <path
      d="M6 9l6 6 6-6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Ride option row                                                    */
/* ------------------------------------------------------------------ */

function RideOptionCard({
  option,
  isExpanded,
  onToggleDetails,
  onSelect,
  selectedCabId,
}) {
  const detailsId = `ride-details-${option.id}`;
  const isSelected = selectedCabId === option.id;

  return (
    <li className={`ride-card ${isSelected ? "ride-card--selected" : ""}`}>
      {option.tag && <span className="ride-card__badge">{option.tag}</span>}

      <div className="ride-card__image">
          <img
            src={option.image || Mini}
            alt={option.name || "Cab"}
            className="ride-card__image-img"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = Mini;
            }}
            loading="lazy"
          />
      </div>

      <div className="ride-card__identity">
        <div className="ride-card__name-row">
          <h3 className="ride-card__name">{option.name}</h3>
          
        </div>
      </div>

      <div className="ride-card__specs">
        <ul
          className="ride-card__spec-list"
          aria-label={`${option.name} specifications`}
        >
          <li className="ride-card__spec">
            <IconUser className="ride-card__spec-icon" />
            {option.seats} Seater
          </li>
          <li className="ride-card__spec">
            <IconSnowflake className="ride-card__spec-icon" />
            {option.ac ? "AC" : "Non-AC"}
          </li>
          <li className="ride-card__spec">
            <IconClock className="ride-card__spec-icon" />
            {option.etaMinutes} mins
          </li>
        </ul>
        <p className="ride-card__tagline">{option.tagline}</p>
      </div>

      <div className="ride-card__fare">
        <span className="ride-card__price">{formatFare(option.fare)}</span>
       
      </div>

      <div className="ride-card__actions">
        <button
          className="btn btn--select-cab"
          onClick={() => onSelect(option.id)}
        >
          {isSelected ? "Selected" : "Select Cab"}
        </button>
        <button
          type="button"
          className="ride-card__details-toggle"
          aria-expanded={isExpanded}
          aria-controls={detailsId}
          onClick={() => onToggleDetails(option.id)}
        >
          View details
          <IconChevronDown
            className={`ride-card__details-icon${isExpanded ? " ride-card__details-icon--open" : ""}`}
          />
        </button>
      </div>

      {isExpanded && (
        <div className="ride-card__modal-overlay" onClick={() => onToggleDetails(option.id)}>
          <div className="ride-card__modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="ride-card__modal-header">
              <h3>{option.name} Details</h3>
              <button
                type="button"
                className="ride-card__modal-close"
                onClick={() => onToggleDetails(option.id)}
                aria-label="Close details"
              >
                &times;
              </button>
            </div>
            <div className="ride-card__modal-body">
              {/* Vehicle Specifications */}
              <div className="ride-card__modal-section">
                <h4 className="ride-card__section-title"><i className="bi bi-car-front-fill" /> Vehicle &amp; Capacity</h4>
                <div className="ride-card__modal-grid">
                  <div className="ride-card__modal-pill">
                    <span className="ride-card__modal-label">Vehicle Type</span>
                    <strong className="ride-card__modal-val">{option.models || option.name || "Sedan / Hatchback"}</strong>
                  </div>
                  <div className="ride-card__modal-pill">
                    <span className="ride-card__modal-label">Seating Capacity</span>
                    <strong className="ride-card__modal-val">{option.seats || 4} Passengers</strong>
                  </div>
                  <div className="ride-card__modal-pill">
                    <span className="ride-card__modal-label">Luggage Capacity</span>
                    <strong className="ride-card__modal-val">{option.bags || option.luggage || 2} Bags</strong>
                  </div>
                  <div className="ride-card__modal-pill">
                    <span className="ride-card__modal-label">Air Conditioning</span>
                    <strong className="ride-card__modal-val">{option.ac !== false ? "AC Included" : "Non-AC"}</strong>
                  </div>
                </div>
              </div>

              {/* Inclusions */}
              <div className="ride-card__modal-section">
                <h4 className="ride-card__section-title ride-card__title--success"><i className="bi bi-check-circle-fill" /> What's Included</h4>
                <ul className="ride-card__checklist">
                  <li><i className="bi bi-check2" /> Base Fare &amp; Fuel Charges</li>
                  <li><i className="bi bi-check2" /> Professional Driver Allowance</li>
                  <li><i className="bi bi-check2" /> Toll &amp; State Tax (as per itinerary)</li>
                  <li><i className="bi bi-check2" /> Clean &amp; Sanitized Vehicle</li>
                </ul>
              </div>

              {/* Exclusions */}
              <div className="ride-card__modal-section">
                <h4 className="ride-card__section-title ride-card__title--warning"><i className="bi bi-exclamation-circle-fill" /> Exclusions</h4>
                <ul className="ride-card__checklist ride-card__checklist--cross">
                  <li><i className="bi bi-x-lg" /> Airport Entry &amp; Parking Fees (payable directly if applicable)</li>
                  <li><i className="bi bi-x-lg" /> Extra km / hour charges beyond booked limit</li>
                  <li><i className="bi bi-x-lg" /> Driver night charges (if pickup/drop between 10 PM - 6 AM)</li>
                </ul>
              </div>

              {/* Cancellation Policy */}
              <div className="ride-card__modal-section ride-card__modal-section--policy">
                <h4 className="ride-card__section-title"><i className="bi bi-shield-check" /> Cancellation Policy</h4>
                <div className="ride-card__policy-box">
                  <p><strong>Free Cancellation:</strong> Up to 6 hours before pickup time for 100% refund.</p>
                  <p><strong>Late Cancellation:</strong> 50% charge if cancelled within 6 hours of pickup.</p>
                  <p><strong>Post-Dispatch / No-Show:</strong> Non-refundable once driver is assigned and dispatched.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

/* ------------------------------------------------------------------ */
/*  List wrapper                                                       */
/* ------------------------------------------------------------------ */

export default function RideOptionList({
  options = RIDE_OPTIONS,
  onSelect,
  selectedCabId,
}) {
  const [expandedId, setExpandedId] = useState(null);

  const handleToggleDetails = useCallback((id) => {
    setExpandedId((current) => (current === id ? null : id));
  }, []);

  const handleSelect = useCallback(
    (id) => {
      onSelect ? onSelect(id) : console.info(`Selected ride option: ${id}`);
    },
    [onSelect],
  );

  if (!options.length) {
    return (
      <div className="ride-list-empty" role="status">
        No ride options available for this route.
      </div>
    );
  }

  return (
    <ul className="ride-list" aria-label="Available ride options">
      {options.map((option) => (
        <RideOptionCard
          key={option.id}
          option={option}
          selectedCabId={selectedCabId}
          isExpanded={expandedId === option.id}
          onToggleDetails={handleToggleDetails}
          onSelect={handleSelect}
        />
      ))}
    </ul>
  );
}
