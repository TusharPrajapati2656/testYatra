import { useState, useCallback, useEffect } from "react";
import { fetchCabDetailsApi } from "../../../../services/cabService";
const REAL_CAB_PHOTOS = {
  suv: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80",
  luxury: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80",
  sedan: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&auto=format&fit=crop&q=80",
  mini: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop&q=80",
  innova: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop&q=80",
  ev: "https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&auto=format&fit=crop&q=80",
};

import "./RideOptionList.css";

const RIDE_OPTIONS = [
  {
    id: "mini",
    name: "Hatchback / Mini",
    tag: "Budget Choice",
    image: REAL_CAB_PHOTOS.mini,
    models: "Maruti WagonR, Indica, Tiago or similar",
    seats: 4,
    bags: 2,
    ac: true,
    etaMinutes: 12,
    tagline: "Pocket-friendly rides for short trips",
    fare: 1199,
  },
  {
    id: "sedan",
    name: "Sedan",
    tag: "Recommended",
    image: REAL_CAB_PHOTOS.sedan,
    models: "Maruti Dzire, Honda Amaze or similar",
    seats: 4,
    bags: 3,
    ac: true,
    etaMinutes: 15,
    tagline: "Comfortable for city & outstation travel",
    fare: 1499,
  },
  {
    id: "prime-sedan",
    name: "Prime Sedan",
    tag: "Extra Comfort",
    image: REAL_CAB_PHOTOS.sedan,
    models: "Toyota Etios, Hyundai Aura or similar",
    seats: 4,
    bags: 3,
    ac: true,
    etaMinutes: 18,
    tagline: "Extra legroom & top rated drivers",
    fare: 1799,
  },
  {
    id: "ev",
    name: "EV Green Cab",
    tag: "Eco Friendly",
    image: REAL_CAB_PHOTOS.ev,
    models: "Tata Tigor EV, BYD e6 or similar",
    seats: 4,
    bags: 2,
    ac: true,
    etaMinutes: 10,
    tagline: "Zero emission quiet electric ride",
    fare: 1699,
  },
  {
    id: "ertiga",
    name: "MUV / Ertiga",
    tag: "Family Choice",
    image: REAL_CAB_PHOTOS.suv,
    models: "Maruti Ertiga, Kia Carens or similar",
    seats: 6,
    bags: 4,
    ac: true,
    etaMinutes: 20,
    tagline: "Spacious 6-seater for group trips",
    fare: 2299,
  },
  {
    id: "innova",
    name: "Innova Crysta",
    tag: "Top Rated",
    image: REAL_CAB_PHOTOS.innova,
    models: "Toyota Innova Crysta 7-Seater",
    seats: 7,
    bags: 5,
    ac: true,
    etaMinutes: 22,
    tagline: "Ultimate comfort for long journeys",
    fare: 3199,
  },
  {
    id: "hycross",
    name: "Innova Hycross",
    tag: "Hybrid Luxury",
    image: REAL_CAB_PHOTOS.innova,
    models: "Toyota Innova Hycross Hybrid",
    seats: 7,
    bags: 5,
    ac: true,
    etaMinutes: 25,
    tagline: "Automatic plush captain seats",
    fare: 3799,
  },
  {
    id: "luxury",
    name: "Executive Luxury",
    tag: "VIP Premier",
    image: REAL_CAB_PHOTOS.luxury,
    models: "Mercedes E-Class, BMW 5 Series or similar",
    seats: 4,
    bags: 3,
    ac: true,
    etaMinutes: 30,
    tagline: "Chauffeur driven VIP executive ride",
    fare: 5999,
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

const formatFare = (value) => {
  const num = typeof value === "object" && value !== null ? Number(value.amount || value.totalAmount || value.baseFare || 0) : Number(value || 0);
  return currencyFormatter.format(num);
};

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

  const fuelType = option.fuelType || option.backendRate?.cab?.fuelType || "Petrol/CNG";
  const distance = option.distance || option.distanceKm || 0;
  const isAssured = option.tag === "Assured Ride" || option.backendRate?.cab?.isAssured === "1";

  // Dynamic details fetching states
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isExpanded) {
      if (details) return; // Avoid re-fetching if already loaded
      setLoading(true);
      setError(null);
      fetchCabDetailsApi(option.id)
        .then((res) => {
          setDetails(res);
          setLoading(false);
        })
        .catch((err) => {
          setError(err?.message || "Failed to load cab details. Please try again.");
          setLoading(false);
        });
    }
  }, [isExpanded, option.id, details]);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchCabDetailsApi(option.id)
      .then((res) => {
        setDetails(res);
      })
      .catch((err) => {
        setError(err?.message || "Failed to load cab details. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [option.id]);

  return (
    <li className={`ride-card ${isSelected ? "ride-card--selected" : ""}`}>
      {/* Badge */}
      {option.tag && (
        <span className="ride-card__badge">{isAssured ? "✦ " : ""}{option.tag}</span>
      )}

      {/* LEFT — Vehicle image */}
      <div className="ride-card__image">
        <img
          src={option.image}
          alt={option.model || option.models || option.name || "Cab vehicle"}
          className="ride-card__image-img"
          loading="lazy"
          onError={(e) => {
            e.target.src = "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&auto=format&fit=crop&q=80";
          }}
        />
      </div>

      {/* MIDDLE-LEFT — Name + route + fuel */}
      <div className="ride-card__identity">
        <div className="ride-card__name-row">
          <h3 className="ride-card__name">{option.name}</h3>
        </div>
        {(option.from || option.pickup) && (
          <div className="ride-card__route-info">
            <span className="ride-card__route-dot from">●</span>
            <span>{option.from || option.pickup}</span>
            <span className="ride-card__route-arrow">→</span>
            <span className="ride-card__route-dot to">●</span>
            <span>{option.to || option.drop}</span>
            {/* {distance > 0 && (
              <span className="ride-card__route-distance" style={{ marginLeft: "1rem", backgroundColor: "#f1f5f9", padding: "0.2rem 0.6rem", borderRadius: "0.4rem", fontSize: "1.15rem", color: "#475569", fontWeight: 600 }}>
                {distance} km
              </span>
            )} */}
          </div>
        )}
      </div>

      {/* MIDDLE-RIGHT — Specs */}
      <div className="ride-card__specs">
        <ul className="ride-card__spec-list" aria-label={`${option.name} specifications`}>
          <li className="ride-card__spec">
            <IconUser className="ride-card__spec-icon" />
            {option.seats || 4} Seater
          </li>
          <li className="ride-card__spec">
            <IconSnowflake className="ride-card__spec-icon" />
            {option.ac !== false ? "AC" : "Non-AC"}
          </li>
          {option.bagCapacity > 0 && (
            <li className="ride-card__spec">
              <IconBag className="ride-card__spec-icon" />
              {option.bagCapacity} Bags
            </li>
          )}
        </ul>
        {option.tagline && !option.instructions?.length && (
          <p className="ride-card__tagline">{option.tagline}</p>
        )}
      </div>

      {/* RIGHT — Fare */}
      <div className="ride-card__fare">
        <span className="ride-card__price">{formatFare(option.fare)}</span>
        <span className="ride-card__fare-label">All inclusive</span>
      </div>

      {/* FAR RIGHT — Actions */}
      <div className="ride-card__actions">
        <button
          className={`btn btn--select-cab ${isSelected ? "btn--selected" : ""}`}
          onClick={() => onSelect(option.id)}
          aria-pressed={isSelected}
        >
          {isSelected ? "✓ Selected" : "Select Cab"}
        </button>
        <button
          type="button"
          className="ride-card__details-toggle"
          aria-expanded={isExpanded}
          aria-controls={detailsId}
          onClick={() => onToggleDetails(option.id)}
        >
          {isExpanded ? "Hide details" : "View details"}
          <IconChevronDown
            className={`ride-card__details-icon${isExpanded ? " ride-card__details-icon--open" : ""}`}
          />
        </button>
      </div>

      {/* Expanded Details Modal */}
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
              {loading && (
                <div className="ride-card__modal-loader-container">
                  <div className="ride-card__modal-spinner" />
                  <p className="ride-card__modal-loader-text">Fetching latest cab details...</p>
                </div>
              )}

              {error && (
                <div className="ride-card__modal-error-container">
                  <i className="bi bi-exclamation-triangle-fill" />
                  <p className="ride-card__modal-error-text">{error}</p>
                  <button type="button" className="btn btn--retry-details" onClick={handleRetry}>
                    Retry Fetching
                  </button>
                </div>
              )}

              {!loading && !error && details && (
                <>
                  <div className="ride-card__modal-section">
                    <h4 className="ride-card__section-title"><i className="bi bi-car-front-fill" /> Vehicle &amp; Capacity</h4>
                    <div className="ride-card__modal-grid">
                      <div className="ride-card__modal-pill">
                        <span className="ride-card__modal-label">Vehicle Type</span>
                        <strong className="ride-card__modal-val">{details.vehicleDetails.type}</strong>
                      </div>
                      <div className="ride-card__modal-pill">
                        <span className="ride-card__modal-label">Seating Capacity</span>
                        <strong className="ride-card__modal-val">{details.vehicleDetails.seating}</strong>
                      </div>
                      <div className="ride-card__modal-pill">
                        <span className="ride-card__modal-label">Luggage</span>
                        <strong className="ride-card__modal-val">{details.vehicleDetails.luggage}</strong>
                      </div>
                      <div className="ride-card__modal-pill">
                        <span className="ride-card__modal-label">Air Conditioning</span>
                        <strong className="ride-card__modal-val">{details.vehicleDetails.ac}</strong>
                      </div>
                      {details.vehicleDetails.fuelType && (
                        <div className="ride-card__modal-pill">
                          <span className="ride-card__modal-label">Fuel Type</span>
                          <strong className="ride-card__modal-val">{details.vehicleDetails.fuelType}</strong>
                        </div>
                      )}
                      {distance > 0 && (
                        <div className="ride-card__modal-pill">
                          <span className="ride-card__modal-label">Route Distance</span>
                          <strong className="ride-card__modal-val">{distance} km</strong>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="ride-card__modal-section">
                    <h4 className="ride-card__section-title ride-card__title--success"><i className="bi bi-check-circle-fill" /> What's Included</h4>
                    <ul className="ride-card__checklist">
                      {details.inclusions.map((ins, i) => (
                        <li key={i}><i className="bi bi-check2" /> {ins}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="ride-card__modal-section">
                    <h4 className="ride-card__section-title ride-card__title--warning"><i className="bi bi-exclamation-circle-fill" /> Exclusions</h4>
                    <ul className="ride-card__checklist ride-card__checklist--cross">
                      {details.exclusions.map((exs, i) => (
                        <li key={i}><i className="bi bi-x-lg" /> {exs}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="ride-card__modal-section ride-card__modal-section--policy">
                    <h4 className="ride-card__section-title"><i className="bi bi-shield-check" /> Cancellation Policy</h4>
                    <div className="ride-card__policy-box">
                      <p><strong>Free Cancellation:</strong> {details.cancellationPolicy.freeCancellation}</p>
                      <p><strong>Late Cancellation:</strong> {details.cancellationPolicy.lateCancellation}</p>
                      <p><strong>Post-Dispatch / No-Show:</strong> {details.cancellationPolicy.noShow}</p>
                    </div>
                  </div>
                </>
              )}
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
  options = [],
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
    <div className="ride-list-container">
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
    </div>
  );
}

