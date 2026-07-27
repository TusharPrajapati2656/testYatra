import { useState, useCallback } from "react";
import Suv from "../../../../assets/images/logo/suv.png";
import Luxury from "../../../../assets/images/logo/luxury.png";
import Sedan from "../../../../assets/images/logo/sedan.png";
import Mini from "../../../../assets/images/logo/mini.png";
import "./RideOptionList.css";

const RIDE_OPTIONS = [
  {
    id: "mini",
    name: "Mini",
    tag: "Recommended",
    image: Mini,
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
    image : Sedan,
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
    image: Suv,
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
    image: Luxury,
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
          <span className="ride-card__inline-spec">
            <IconUser className="ride-card__inline-icon" />
            {option.seats}
          </span>
          <span className="ride-card__inline-spec">
            <IconBag className="ride-card__inline-icon" />
            {option.bags}
          </span>
        </div>
        <p className="ride-card__models">{option.models}</p>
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
        <span className="ride-card__price-caption">One way</span>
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
        <div id={detailsId} className="ride-card__details">
          <dl className="ride-card__details-grid">
            <div className="ride-card__details-row">
              <dt>Vehicle type</dt>
              <dd>{option.models}</dd>
            </div>
            <div className="ride-card__details-row">
              <dt>Seating capacity</dt>
              <dd>{option.seats} passengers</dd>
            </div>
            <div className="ride-card__details-row">
              <dt>Luggage capacity</dt>
              <dd>{option.bags} bags</dd>
            </div>
            <div className="ride-card__details-row">
              <dt>Estimated pickup</dt>
              <dd>{option.etaMinutes} mins</dd>
            </div>
          </dl>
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
