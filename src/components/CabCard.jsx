import PropTypes from 'prop-types';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CabCard.css';

const CAB_IMAGES = {
  hatchback: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=800&auto=format&fit=crop",
  sedan: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?q=80&w=800&auto=format&fit=crop",
  suv: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=800&auto=format&fit=crop",
  luxury: "https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=800&auto=format&fit=crop",
  default: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=800&auto=format&fit=crop"
};

function getCabImage(category) {
  if (!category) return CAB_IMAGES.default;
  const cat = category.toLowerCase();
  // Check luxury/premium before sedan/suv so e.g. "Luxury Sedan" or
  // "Premium SUV" don't fall into the plain sedan/suv bucket and end up
  // looking identical to the non-premium tier.
  if (cat.includes('luxury') || cat.includes('premium')) return CAB_IMAGES.luxury;
  if (cat.includes('suv')) return CAB_IMAGES.suv;
  if (cat.includes('sedan')) return CAB_IMAGES.sedan;
  if (cat.includes('hatch')) return CAB_IMAGES.hatchback;
  return CAB_IMAGES.default;
}

const SPEC_ICONS = {
  seats: (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="cab-card-new__spec-svg">
      <circle cx="9" cy="7" r="3" stroke="currentColor" strokeWidth="2" />
      <path d="M3 20c0-4 2.7-6 6-6s6 2 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="17" cy="7" r="2.2" stroke="currentColor" strokeWidth="2" />
      <path d="M20 20c0-3.5-1.5-5.3-3.5-5.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  ac: (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="cab-card-new__spec-svg">
      <rect x="2" y="6" width="20" height="9" rx="3" stroke="currentColor" strokeWidth="2" />
      <path d="M7 15v3M12 15v3M17 15v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="7.5" cy="10.5" r="1" fill="currentColor" />
      <circle cx="11.5" cy="10.5" r="1" fill="currentColor" />
      <circle cx="15.5" cy="10.5" r="1" fill="currentColor" />
    </svg>
  ),
  luggage: (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="cab-card-new__spec-svg">
      <rect x="5" y="8" width="14" height="11" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M9 8V6a3 3 0 016 0v2" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
  eta: (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="cab-card-new__spec-svg">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
};

function HeartIcon({ filled }) {
  return (
    <svg viewBox="0 0 24 24" className="cab-card-new__heart-svg" aria-hidden="true">
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={filled ? '#ef4444' : 'rgba(255,255,255,0.5)'}
        stroke={filled ? '#ef4444' : 'rgba(255,255,255,0.8)'}
        strokeWidth="1.5"
      />
    </svg>
  );
}

function formatFare(fare) {
  if (!fare) return '—';
  const amount = fare?.amount ?? fare;
  if (!amount && amount !== 0) return '—';
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

const DEFAULT_CARD_ROUTES = [
  { pickup: 'Delhi', drop: 'Agra' },
  { pickup: 'Delhi', drop: 'Jaipur' },
  { pickup: 'Delhi', drop: 'Chandigarh' },
  { pickup: 'New Delhi Stn', drop: 'IGI Airport T3' },
  { pickup: 'Gurugram', drop: 'Noida Film City' },
  { pickup: 'Faridabad', drop: 'Cyber Hub' },
  { pickup: 'Delhi', drop: 'Dehradun' },
  { pickup: 'Delhi', drop: 'Shimla' },
];

function CabCard({ cab, onBook }) {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [booked, setBooked] = useState(false);

  // Deterministic fallback route per cab so cards never share identical default routes
  const cabKey = String(cab.id || cab.name || cab.category || '0');
  let charSum = 0;
  for (let i = 0; i < cabKey.length; i++) {
    charSum += cabKey.charCodeAt(i);
  }
  const fallbackRoute = DEFAULT_CARD_ROUTES[charSum % DEFAULT_CARD_ROUTES.length];

  const pickupCity = (cab.pickup && cab.pickup !== cab.drop) ? cab.pickup : (cab.from || fallbackRoute.pickup);
  const dropCity = (cab.drop && cab.drop !== cab.pickup) ? cab.drop : (cab.to || fallbackRoute.drop);

  const handleBook = () => {
    if (onBook) {
      onBook(cab);
    } else {
      // Navigate to cab results with rental mode pre-selected for this cab type
      const cabType = (cab.category || '').toLowerCase().includes('suv') ? 'hycross'
        : (cab.category || '').toLowerCase().includes('sedan') ? 'sedan'
        : (cab.category || '').toLowerCase().includes('hatch') ? 'sedan'
        : (cab.category || '').toLowerCase().includes('luxury') ? 'hycross'
        : 'sedan';

      navigate(`/cab-results?from=${encodeURIComponent(pickupCity)}&to=${encodeURIComponent(dropCity)}&tripType=outstation`, {
        state: {
          pickup: pickupCity,
          from: pickupCity,
          drop: dropCity,
          to: dropCity,
          tripType: 'outstation',
          pickupDate: new Date().toISOString().slice(0, 10),
          pickupTime: '09:00',
          preSelectedCabType: cabType,
        },
      });
    }
    setBooked(true);
  };

  const etaText = cab.etaMinutes ? `${cab.etaMinutes} min ETA` : 'On time';
  const bagsText = cab.bagCapacity ?? cab.bags ?? 2;
  // Prefer the cab's own photo — falling back to the category bucket alone
  // collapses distinct categories (e.g. "MUV / SUV" and "Premium SUV") onto
  // the same 4 stock photos, so every card in that bucket looks identical.
  const cabImage = cab.image || getCabImage(cab.category);

  return (
    <article className="cab-card-new" aria-label={`${cab.name} cab`}>
      {/* ---------- Image Banner ---------- */}
      <div className="cab-card-new__media">
        <img
          src={cabImage}
          alt={cab.name}
          className="cab-card-new__img"
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = CAB_IMAGES.default;
          }}
        />

        {/* Wishlist heart */}
        <button
          type="button"
          className={`cab-card-new__heart${liked ? ' is-liked' : ''}`}
          onClick={() => setLiked((v) => !v)}
          aria-label={liked ? 'Remove from favourites' : 'Add to favourites'}
        >
          <HeartIcon filled={liked} />
        </button>

        {/* Category badge */}
        {cab.category && (
          <span className="cab-card-new__badge">{cab.category}</span>
        )}
      </div>

      {/* ---------- Body ---------- */}
      <div className="cab-card-new__body">
        {/* Name + rating row */}
        <div className="cab-card-new__header">
          <h3 className="cab-card-new__name">{cab.name}</h3>
          {cab.rating && (
            <span className="cab-card-new__rating">
              ★ {Number(cab.rating).toFixed(1)}
            </span>
          )}
        </div>

        {/* Specs pills row */}
        <ul className="cab-card-new__specs" aria-label="Specifications">
          <li className="cab-card-new__spec">
            {SPEC_ICONS.seats}
            {cab.seats ?? 4} Seater
          </li>
        </ul>

        {/* Route strip */}
        <div className="cab-card-new__route">
          <span className="cab-card-new__route-dot cab-card-new__route-dot--from" aria-hidden="true" />
          <span className="cab-card-new__route-label">{pickupCity}</span>
          <span className="cab-card-new__route-line" aria-hidden="true" />
          <span className="cab-card-new__route-dot cab-card-new__route-dot--to" aria-hidden="true" />
          <span className="cab-card-new__route-label">{dropCity}</span>
        </div>

        {/* Footer: price + book */}
        <div className="cab-card-new__footer">
          <div className="cab-card-new__price-block">
            <span className="cab-card-new__price-label">Starts from</span>
            <span className="cab-card-new__price">{formatFare(cab.fare)}</span>
          </div>

          <button
            type="button"
            className={`cab-card-new__book-btn${booked ? ' is-booked' : ''}`}
            onClick={handleBook}
            aria-label={`Book ${cab.name}`}
          >
            {booked ? 'Booked ✓' : 'Book Now'}
          </button>
        </div>
      </div>
    </article>
  );
}

CabCard.propTypes = {
  cab: PropTypes.object.isRequired,
  onBook: PropTypes.func,
};

export default CabCard;