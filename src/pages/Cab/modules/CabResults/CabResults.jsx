import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import RideOptionList from "./RideOptionList";
import Footer from "../../../../components/common/Footer/Footer";
import Header from "../../../../components/common/Header/Header";
import ModifySearchBar from "./ModifySearchBar";
import InternalLinkSection from "../../../../components/common/InternalLinks/InternalLinkSection";
import PopularRoutes from "../../../../components/common/PopularRoutes/PopularRoutes";
import { useInternalLinks } from "../../../../hooks/useInternalLinks";
import api from "../../../../services/api";
import { INTERNAL_LINK_SECTIONS } from "../../../../constants/internalLinkSections";
const REAL_CAB_PHOTOS = {
  suv: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80",
  luxury: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80",
  sedan: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&auto=format&fit=crop&q=80",
  mini: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop&q=80",
};

import "./CabResults.css";

const getFallbackCabImage = (cab) => {
  if (
    cab?.image &&
    typeof cab.image === "string" &&
    (cab.image.startsWith("http") ||
      cab.image.startsWith("data:") ||
      cab.image.startsWith("/"))
  ) {
    return cab.image;
  }
  const typeStr =
    `${cab?.type || ""} ${cab?.name || ""} ${cab?.model || ""} ${cab?.models || ""} ${cab?.sClass || ""}`.toLowerCase();
  if (
    typeStr.includes("suv") ||
    typeStr.includes("innova") ||
    typeStr.includes("ertiga") ||
    typeStr.includes("6") ||
    typeStr.includes("7")
  ) {
    return REAL_CAB_PHOTOS.suv;
  }
  if (
    typeStr.includes("luxury") ||
    typeStr.includes("camry") ||
    typeStr.includes("superb") ||
    typeStr.includes("bmw") ||
    typeStr.includes("mercedes")
  ) {
    return REAL_CAB_PHOTOS.luxury;
  }
  if (
    typeStr.includes("sedan") ||
    typeStr.includes("etios") ||
    typeStr.includes("dzire") ||
    typeStr.includes("amaze")
  ) {
    return REAL_CAB_PHOTOS.sedan;
  }
  return REAL_CAB_PHOTOS.mini;
};

const BOOKING_STEPS = [
  { id: "search", label: "Search" },
  { id: "select-cab", label: "Select Cab" },
  { id: "traveller-details", label: "Traveller Details" },
  { id: "payment", label: "Payment" },
  { id: "confirmed", label: "Confirmed" },
];

const CURRENT_STEP_ID = "select-cab";

const TRUST_BADGES = [
  {
    id: "price",
    icon: "tag",
    title: "Best Price Guarantee",
    description: "Get the best fare, always",
  },
  {
    id: "safe",
    icon: "shield",
    title: "Safe & Secure",
    description: "Verified drivers & cabs",
  },
  {
    id: "pickup",
    icon: "clock",
    title: "On-time Pickup",
    description: "Reliable rides, on time",
  },
  {
    id: "support",
    icon: "headset",
    title: "24x7 Support",
    description: "We're here to help",
  },
];

/**
 * Fare figures are the source of truth; taxes and platform fee are
 * derived so the totals shown in the booking summary always stay in sync
 * with whichever cab the traveller selects.
 */

const INITIAL_VISIBLE_COUNT = 4;
const LOCATION_COORDINATES = {
  "New Delhi Railway Station": { latitude: 28.6429, longitude: 77.2195 },
  "Indira Gandhi International Airport": { latitude: 28.5562, longitude: 77.1000 },
  "Connaught Place": { latitude: 28.6315, longitude: 77.2167 },
  "Gurugram Cyber Hub": { latitude: 28.4946, longitude: 77.0888 },
  "Noida Sector 62": { latitude: 28.6271, longitude: 77.3714 },
  "Mumbai Airport T2": { latitude: 19.0896, longitude: 72.8656 },
  "Bandra Kurla Complex": { latitude: 19.0607, longitude: 72.8653 },
};

/* ------------------------------------------------------------------ */
/*  Utilities                                                         */
/* ------------------------------------------------------------------ */

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const formatCurrency = (value) => currencyFormatter.format(value);

const getFareBreakdown = (cab) => {
  const fare = Number(cab.fare || 0);
  const total = Number(cab.feeQuote?.totalPayable || fare);
  return { fare, taxesAndFees: Math.max(0, total - fare), platformFee: 0, total };
};

/* ------------------------------------------------------------------ */
/*  Icon primitives (inline SVG — no external icon dependency)        */
/* ------------------------------------------------------------------ */

const IconCheck = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <path
      d="M5 13l4 4L19 7"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IconChevronRight = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <path
      d="M9 6l6 6-6 6"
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

const IconSwap = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <path
      d="M7 4v13M7 17l-3-3M7 17l3-3M17 20V7M17 7l-3 3M17 7l3 3"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IconCalendar = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <rect
      x="3"
      y="5"
      width="18"
      height="16"
      rx="2"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M3 10h18M8 3v4M16 3v4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const IconUsers = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <circle cx="9" cy="8" r="3.2" stroke="currentColor" strokeWidth="2" />
    <path
      d="M2.8 20c.8-3.3 3.3-5.2 6.2-5.2s5.4 1.9 6.2 5.2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M15.5 5.2a3.2 3.2 0 010 6.2M18.4 20c-.5-2.2-1.6-3.8-3.2-4.7"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const IconEdit = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <path
      d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

const IconMapPin = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <path
      d="M12 21s7-6.2 7-11.5A7 7 0 105 9.5C5 14.8 12 21 12 21z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="9.5" r="2.3" stroke="currentColor" strokeWidth="2" />
  </svg>
);

const IconTag = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <path
      d="M3 11.5V4a1 1 0 011-1h7.5L21 11.5 12.5 20 3 11.5z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="7.5" cy="7.5" r="1.3" fill="currentColor" />
  </svg>
);

const IconShield = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <path
      d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M9.2 12l1.8 1.8 3.8-3.8"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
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

const IconHeadset = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <path
      d="M4 13v-1a8 8 0 0116 0v1"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <rect
      x="2.5"
      y="13"
      width="4"
      height="6"
      rx="1.5"
      stroke="currentColor"
      strokeWidth="2"
    />
    <rect
      x="17.5"
      y="13"
      width="4"
      height="6"
      rx="1.5"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M19.5 19v.5A3.5 3.5 0 0116 23h-2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const IconCarSide = (props) => (
  <svg viewBox="0 0 64 40" fill="none" aria-hidden="true" {...props}>
    <path
      d="M6 26c-2 0-3.5-1.5-3.5-3.5S4 19 6 19h2l4-8c1-2 3-3 5-3h16c2 0 4 1 5 3l3 7h3.5c2 0 3.5 1.6 3.5 3.5S60 26 58 26"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M6 26h52M12 19h34"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="16" cy="27" r="4.5" fill="currentColor" />
    <circle cx="48" cy="27" r="4.5" fill="currentColor" />
  </svg>
);

const ICON_MAP = {
  tag: IconTag,
  shield: IconShield,
  clock: IconClock,
  headset: IconHeadset,
};

/* ------------------------------------------------------------------ */
/*  Presentational subcomponents                                      */
/* ------------------------------------------------------------------ */

function BrandLogo() {
  return (
    <a href="/" className="brand-logo" aria-label="YatraB2B home">
      <span className="brand-logo__mark" aria-hidden="true">
        <IconCarSide className="brand-logo__icon" />
      </span>
      <span className="brand-logo__text">
        Yatra<span className="brand-logo__text--accent">B2B</span>
      </span>
    </a>
  );
}

function ProgressSteps({ steps, currentStepId }) {
  const currentIndex = steps.findIndex((step) => step.id === currentStepId);

  return (
    <nav className="progress-steps" aria-label="Booking progress">
      <ol className="progress-steps__list">
        {steps.map((step, index) => {
          const isComplete = index < currentIndex;
          const isCurrent = index === currentIndex;
          const status = isComplete
            ? "complete"
            : isCurrent
              ? "current"
              : "upcoming";

          return (
            <li
              key={step.id}
              className={`progress-steps__item progress-steps__item--${status}`}
              aria-current={isCurrent ? "step" : undefined}
            >
              <span className="progress-steps__marker">
                {isComplete ? (
                  <IconCheck className="progress-steps__check-icon" />
                ) : (
                  index + 1
                )}
              </span>
              <span className="progress-steps__label">{step.label}</span>
              {index < steps.length - 1 && (
                <span
                  className="progress-steps__connector"
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function SearchSummaryBar({ trip, onEditSearch }) {
  const isRental = trip.type === "rental";
  const isRoundTrip = trip.type === "round-trip";

  return (
    <div
      className="search-summary"
      role="group"
      aria-label="Trip search summary"
    >
      <div className="search-summary__field">
        <span className="search-summary__eyebrow">From</span>
        <div className="search-summary__value-row">
          <span
            className="search-summary__dot search-summary__dot--from"
            aria-hidden="true"
          />
          <span className="search-summary__value">
            {trip.from.city} ({trip.from.code})
          </span>
        </div>
        <span className="search-summary__caption">{trip.from.address}</span>
      </div>

      {!isRental && (
        <>
          <IconSwap className="search-summary__swap-icon" aria-hidden="true" />
          <div className="search-summary__field">
            <span className="search-summary__eyebrow">To</span>
            <div className="search-summary__value-row">
              <IconMapPin className="search-summary__pin-icon" aria-hidden="true" />
              <span className="search-summary__value">
                {trip.to.city} ({trip.to.code})
              </span>
            </div>
            <span className="search-summary__caption">{trip.to.address}</span>
          </div>
        </>
      )}

      {isRental && (
        <>
          <IconSwap className="search-summary__swap-icon" style={{opacity: 0}} aria-hidden="true" />
          <div className="search-summary__field">
            <span className="search-summary__eyebrow">Rental Package</span>
            <div className="search-summary__value-row">
              <IconMapPin className="search-summary__pin-icon" aria-hidden="true" />
              <span className="search-summary__value">
                {trip.rentalPackage || "8 Hrs / 80 KM"}
              </span>
            </div>
            <span className="search-summary__caption">Local Rental</span>
          </div>
        </>
      )}

      <div className="search-summary__divider" aria-hidden="true" />

      <div className="search-summary__field">
        <span className="search-summary__eyebrow">Date &amp; Time</span>
        <div className="search-summary__value-row">
          <IconCalendar
            className="search-summary__meta-icon"
            aria-hidden="true"
          />
          <span className="search-summary__value">{trip.date}</span>
        </div>
        <span className="search-summary__caption">
          Pickup at {trip.time}
          {isRoundTrip && trip.returnDate && ` | Return: ${trip.returnDate}`}
        </span>
      </div>

      <div className="search-summary__divider" aria-hidden="true" />

      <div className="search-summary__field">
        <span className="search-summary__eyebrow">Travellers</span>
        <div className="search-summary__value-row">
          <IconUsers className="search-summary__meta-icon" aria-hidden="true" />
          <span className="search-summary__value">{trip.travellers}</span>
          <IconChevronRight
            className="search-summary__chevron-icon"
            aria-hidden="true"
          />
        </div>
      </div>

      <button
        type="button"
        className="btn btn--edit-search"
        onClick={onEditSearch}
      >
        <IconEdit className="btn--edit-search__icon" />
        Edit Search
      </button>
    </div>
  );
}

function TrustBadgeList({ badges }) {
  return (
    <ul className="modify-search__container trust-badges">
      {badges.map((badge) => {
        const Icon = ICON_MAP[badge.icon];
        return (
          <li key={badge.id} className="trust-badges__item">
            <span className="trust-badges__icon-wrap">
              <Icon className="trust-badges__icon" />
            </span>
            <span className="trust-badges__copy">
              <span className="trust-badges__title">{badge.title}</span>
              <span className="trust-badges__description">
                {badge.description}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function CabListSkeleton({ count = 4 }) {
  return (
    <ul className="cab-list" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <li key={index} className="cab-card cab-card--skeleton">
          <div className="skeleton skeleton--thumb" />
          <div className="cab-card__identity">
            <div className="skeleton skeleton--line skeleton--line-wide" />
            <div className="skeleton skeleton--line skeleton--line-medium" />
          </div>
          <div className="skeleton skeleton--line skeleton--line-narrow" />
          <div className="skeleton skeleton--price" />
        </li>
      ))}
    </ul>
  );
}

function CabListError({ message, onRetry }) {
  return (
    <div className="cab-list-error" role="alert">
      <p className="cab-list-error__message">{message}</p>
      <button type="button" className="btn btn--retry" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

function SortControl({ sortBy, onChange }) {
  return (
    <div className="sort-control">
      <label className="sort-control__label" htmlFor="cab-sort-select">
        Sort
      </label>
      <select
        id="cab-sort-select"
        className="sort-control__select"
        value={sortBy}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="recommended">Recommended</option>
        <option value="price-low-high">Price: Low to High</option>
        <option value="price-high-low">Price: High to Low</option>
        <option value="eta">Fastest Pickup</option>
      </select>
      <IconChevronDown className="sort-control__icon" aria-hidden="true" />
    </div>
  );
}

function BookingSummaryPanel({ trip, selectedCab, onProceed }) {
  const breakdown = selectedCab ? getFareBreakdown(selectedCab) : null;

  return (
    <aside className="booking-summary" aria-label="Your booking summary">
      <h2 className="booking-summary__title">Your Booking</h2>

      <ul className="booking-summary__route">
        <li className="booking-summary__route-item">
          <span
            className="booking-summary__route-dot booking-summary__route-dot--from"
            aria-hidden="true"
          />
          <span>
            <span className="booking-summary__route-name">
              {trip.from.city} {trip.from.code ? `(${trip.from.code})` : ""}
            </span>
            <span className="booking-summary__route-address">
              {trip.from.address}
            </span>
          </span>
        </li>
        {trip.type === "rental" ? (
          <li className="booking-summary__route-item">
            <IconMapPin
              className="booking-summary__route-pin"
              aria-hidden="true"
            />
            <span>
              <span className="booking-summary__route-name">
                {trip.rentalPackage || "Rental Package"}
              </span>
              <span className="booking-summary__route-address">
                Local Rental
              </span>
            </span>
          </li>
        ) : (
          <li className="booking-summary__route-item">
            <IconMapPin
              className="booking-summary__route-pin"
              aria-hidden="true"
            />
            <span>
              <span className="booking-summary__route-name">
                {trip.to.city} {trip.to.code ? `(${trip.to.code})` : ""}
              </span>
              <span className="booking-summary__route-address">
                {trip.to.address}
              </span>
            </span>
          </li>
        )}
      </ul>

      <dl className="booking-summary__meta">
        <div className="booking-summary__meta-row">
          <dt>Date &amp; Time</dt>
          <dd>
            {trip.dateTime}
            {trip.type === "round-trip" && trip.returnDate && (
              <>
                <br />
                <small>Return: {trip.returnDate}</small>
              </>
            )}
          </dd>
        </div>
        <div className="booking-summary__meta-row">
          <dt>Travellers</dt>
          <dd>{trip.travellers}</dd>
        </div>
      </dl>

      {selectedCab && breakdown ? (
        <>
          <dl className="booking-summary__fare">
            <div className="booking-summary__fare-row">
              <dt>Fare ({selectedCab.name})</dt>
              <dd>{formatCurrency(breakdown.fare)}</dd>
            </div>
            <div className="booking-summary__fare-row">
              <dt>Taxes &amp; Fees</dt>
              <dd>{formatCurrency(breakdown.taxesAndFees)}</dd>
            </div>
            <div className="booking-summary__fare-row">
              <dt>Platform Fee</dt>
              <dd>{formatCurrency(breakdown.platformFee)}</dd>
            </div>
          </dl>

          <div className="booking-summary__total">
            <span>Total Amount</span>
            <strong>{formatCurrency(breakdown.total)}</strong>
          </div>

          <div className="booking-summary__cancellation">
            <IconShield className="booking-summary__cancellation-icon" />
            <span>
              <strong>Free cancellation</strong>
              <br />
              Up to 1 hour before pickup
            </span>
          </div>

          <button
            type="button"
            className="btn btn--proceed"
            onClick={onProceed}
          >
            Proceed to Traveller Details
          </button>
        </>
      ) : (
        <p className="booking-summary__empty">
          Select a cab to see your fare breakdown.
        </p>
      )}

      <p className="booking-summary__footnote">
        Secure Booking &bull; 100% Safe &amp; Reliable
      </p>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/*  Page-level component                                              */
/* ------------------------------------------------------------------ */

export default function CabResults({ setCabSearch, setCabBooking }) {
  const location = useLocation();
  const navigate = useNavigate();
  const sentinelRef = useRef(null);

  // Cab type to pre-select (passed from TaxiTourDetails VIEW DETAILS button)
  const preSelectedCabType = location.state?.preSelectedCabType || null;  // e.g. "sedan", "ertiga", "carens", "hycross"

  const [cabs, setCabs] = useState([]);
  const [status, setStatus] = useState("loading"); // 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState("");
  const staticPopularRoutes = useInternalLinks(INTERNAL_LINK_SECTIONS.CAB_ROUTES, { limit: 8 });
  const [apiPopularRoutes, setApiPopularRoutes] = useState([]);

  useEffect(() => {
    let isMounted = true;
    const fetchPopularRoutes = async () => {
      try {
        const { data } = await api.get("/api/cabs/popular-routes");
        const routeList = data?.routes || data?.data || [];
        if (isMounted && Array.isArray(routeList) && routeList.length > 0) {
          const formatted = routeList.map((r, idx) => {
            const fromCity = r.fromCity || r.source || r.from || "Delhi";
            const toCity = r.toCity || r.destination || r.to || "Agra";
            return {
              id: r.id || `api-cab-route-${idx}`,
              fromCity,
              toCity,
              distanceKm: r.distanceKm || r.distance || 200,
              label: `${fromCity} to ${toCity} Cabs`,
              to: `/cab-results?from=${encodeURIComponent(fromCity)}&to=${encodeURIComponent(toCity)}`,
            };
          });
          setApiPopularRoutes(formatted);
        }
      } catch {
        // Backend API not available — fallback gracefully without touching backend
      }
    };
    fetchPopularRoutes();
    return () => {
      isMounted = false;
    };
  }, []);

  const displayPopularRoutes = useMemo(() => {
    return apiPopularRoutes.length ? apiPopularRoutes : staticPopularRoutes.links;
  }, [apiPopularRoutes, staticPopularRoutes.links]);
  const [selectedCabId, setSelectedCabId] = useState(null);
  const [sortBy, setSortBy] = useState("recommended");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const packageScrollRef = useRef(null);

  const scrollPackages = (direction) => {
    if (packageScrollRef.current) {
      const scrollAmount = 200;
      packageScrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      });
    }
  };

  const getSearchFromLocation = useCallback(() => {
    const params = new URLSearchParams(location.search);
    const fromParam = params.get("from") || params.get("pickup") || params.get("source") || params.get("route") || params.get("city") || params.get("airportRoute");
    const toParam = params.get("to") || params.get("drop") || params.get("destination");
    // Read tripType from URL param too (e.g. ?tripType=rental from TaxiTourDetails)
    const tripTypeParam = params.get("tripType");

    if (location.state && (location.state.pickup || location.state.from)) {
      const p = location.state.pickup || location.state.from;
      const d = location.state.drop || location.state.to;
      return {
        ...location.state,
        pickup: p,
        drop: d,
        from: p,
        to: d,
      };
    }

    if (fromParam || toParam) {
      const p = fromParam ? decodeURIComponent(fromParam) : "Delhi";
      const d = toParam ? decodeURIComponent(toParam) : "Jaipur";
      const isAirport = p.toLowerCase().includes("airport") || d.toLowerCase().includes("airport");
      const resolvedTripType = tripTypeParam || (isAirport ? "airport" : "one-way");
      return {
        pickup: p,
        drop: d,
        from: p,
        to: d,
        tripType: resolvedTripType,
        rentalPackage: resolvedTripType === "rental" ? "4hr-40km" : "",
        pickupDate: new Date().toISOString().slice(0, 10),
        pickupTime: "09:30",
      };
    }

    return {
      pickup: "Delhi",
      drop: "Jaipur",
      from: "Delhi",
      to: "Jaipur",
      tripType: "one-way",
      pickupDate: new Date().toISOString().slice(0, 10),
      pickupTime: "09:30",
    };
  }, [location.state, location.search]);

  const [searchData, setSearchData] = useState(getSearchFromLocation);

  useEffect(() => {
    const updated = getSearchFromLocation();
    setSearchData(updated);
    setCabSearch?.(updated);
  }, [location.search, location.state, getSearchFromLocation, setCabSearch]);

  const fetchCabs = useCallback(() => {
    const loadCabs = async () => {
      setStatus("loading");
      setErrorMessage("");
      try {
        const tripType = searchData.tripType === "rental" ? 3 : searchData.tripType === "airport" ? 4 : searchData.tripType === "round-trip" ? 2 : 1;
        const pickupLocation = searchData.pickup || searchData.from;
        let dropLocation = searchData.drop || searchData.to;
        
        if (searchData.tripType === "rental") {
          dropLocation = pickupLocation; // For rental, drop is usually same as pickup or N/A
        }

        if (!pickupLocation || !dropLocation) throw new Error("Please enter pickup and drop locations.");
        const sourceCoordinates = LOCATION_COORDINATES[pickupLocation] || { latitude: 28.6139, longitude: 77.2090 };
        const destinationCoordinates = LOCATION_COORDINATES[dropLocation] || { latitude: 28.5562, longitude: 77.1000 };
        const routes = [{
          source: { address: pickupLocation, name: pickupLocation, coordinates: sourceCoordinates },
          destination: { address: dropLocation, name: dropLocation, coordinates: destinationCoordinates },
          startDate: searchData.pickupDate || searchData.journeyDate,
          startTime: `${searchData.pickupTime || "09:30"}:00`,
        }];
        const { data } = await api.post("/api/cabs/quote", {
          tripType,
          cabType: [1, 2, 3, 5, 6, 72, 73, 74],
          routes,
        });
        const rates = data?.data?.cabRate || [];
        const liveCabs = rates
          .map((rate, index) => {
            const rawType =
              rate.cab?.type ||
              rate.cab?.category ||
              rate.cab?.model ||
              rate.cab?.sClass ||
              "Sedan";
            const rawModel =
              rate.cab?.model ||
              rate.cab?.sClass ||
              `${rawType} or similar`;
            const rawImage = rate.cab?.image || "";

            return {
              id: String(
                rate.cab?.id ?? rate.cabType ?? rate.id ?? `live-${index}`,
              ),
              name: rawType,
              models: rawModel,
              type: rawType,
              model: rawModel,
              image: getFallbackCabImage({
                type: rawType,
                model: rawModel,
                image: rawImage,
              }),
              seats:
                rate.cab?.seatingCapacity ||
                (rawType.toLowerCase().includes("suv") ? 6 : 4),
              bagCapacity: rate.cab?.bagCapacity || 2,
              bigBagCapacity: rate.cab?.bigBagCapaCity || 1,
              fuelType: rate.cab?.fuelType || "Petrol/Diesel",
              instructions: rate.cab?.instructions || [],
              fare: Number(rate.fare?.totalAmount ?? 0),
              distance: rate.distance,
              cancellationPolicy: rate.cancellationPolicy,
              feeQuote: rate.feeQuote,
              backendRate: rate,
              backendRequest: { tripType, routes },
            };
          })
          .filter((cab) => cab.fare > 0);
        if (!liveCabs.length) throw new Error("No cabs available for this route.");
        setCabs(liveCabs);

        // Auto-select the cab type chosen on TaxiTourDetails page
        if (preSelectedCabType) {
          const typeKeywords = {
            sedan: ["sedan", "dzire", "etios", "amaze"],
            ertiga: ["ertiga", "mpv"],
            carens: ["carens", "kia"],
            hycross: ["hycross", "innova", "crysta", "suv"],
          };
          const keywords = typeKeywords[preSelectedCabType] || [preSelectedCabType];
          const matched = liveCabs.find((c) => {
            const nameStr = `${c.name} ${c.model} ${c.type} ${c.models || ""}`.toLowerCase();
            return keywords.some((kw) => nameStr.includes(kw));
          });
          setSelectedCabId(matched ? matched.id : liveCabs[0].id);
        } else {
          setSelectedCabId(liveCabs[0].id);
        }

        setStatus("success");
      } catch (error) {
        setErrorMessage(error.response?.status === 401 ? "Please login before searching cabs." : error.response?.data?.error || error.message || "Cabs could not be loaded.");
        setStatus("error");
      }
    };
    loadCabs();
  }, [searchData]);

  useEffect(() => {
    fetchCabs();
  }, [fetchCabs]);

  const sortedCabs = useMemo(() => {
    const list = [...cabs];
    switch (sortBy) {
      case "price-low-high":
        return list.sort((a, b) => a.fare - b.fare);
      case "price-high-low":
        return list.sort((a, b) => b.fare - a.fare);
      case "eta":
        return list.sort((a, b) => a.etaMinutes - b.etaMinutes);
      case "recommended":
      default:
        return list.sort((a, b) => (b.tag ? 1 : 0) - (a.tag ? 1 : 0));
    }
  }, [cabs, sortBy]);

  const visibleCabs = sortedCabs.slice(0, visibleCount);
  const hasMoreCabs = visibleCount < sortedCabs.length;

  const selectedCab = useMemo(
    () => cabs.find((cab) => cab.id === selectedCabId) ?? null,
    [cabs, selectedCabId],
  );

  const handleSelectCab = useCallback((cabId) => {
    setSelectedCabId(cabId);
  }, []);

  const handleEditSearch = useCallback(() => {
    window?.dispatchEvent?.(new CustomEvent("yatrab2b:edit-search"));
  }, []);

  const handleShowMore = useCallback(() => {
    setVisibleCount((current) => current + INITIAL_VISIBLE_COUNT);
  }, []);

  // Infinite scroll implementation via Intersection Observer
  useEffect(() => {
    if (status !== "success" || !hasMoreCabs) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          handleShowMore();
        }
      },
      {
        root: null,
        rootMargin: "200px 0px", // Trigger early before reaching exact bottom
        threshold: 0.1,
      }
    );

    const currentTarget = sentinelRef.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
      observer.disconnect();
    };
  }, [status, hasMoreCabs, handleShowMore]);

  const handleProceed = useCallback(() => {
    const cabToBook = selectedCab || cabs.find((c) => c.id === selectedCabId) || cabs[0];
    if (!cabToBook) return;

    const bookingData = {
      cab: cabToBook,
      fare: getFareBreakdown(cabToBook),
      backendRequest: cabToBook.backendRequest,
    };

    setCabBooking?.(bookingData);
    try {
      sessionStorage.setItem("yt_cab_booking", JSON.stringify(bookingData));
    } catch {}

    navigate("/cab/rider-details");
  }, [navigate, selectedCab, cabs, selectedCabId, setCabBooking]);

  const handleModifySearch = useCallback(
    (values) => {
      setSearchData(values);

      if (setCabSearch) {
        setCabSearch((previous) => ({
          ...previous,
          pickup: values.pickup || values.from,
          drop: values.drop || values.to,
          pickupDate: values.pickupDate || values.journeyDate,
          pickupTime: values.pickupTime || "09:30",
          tripType: values.tripType || "one-way",
          returnDate: values.returnDate || "",
          rentalPackage: values.rentalPackage || "",
        }));
      }
    },
    [setCabSearch],
  );

  return (
    <div className="page">
      <Header />
      <main className="page__main">
        <ModifySearchBar
          initialValues={{
            from: searchData.pickup || searchData.from || "",
            to: searchData.drop || searchData.to || "",
            journeyDate: searchData.pickupDate || searchData.journeyDate || "",
            pickupTime: searchData.pickupTime || "",
            tripType: searchData.tripType || "one-way",
            returnDate: searchData.returnDate || "",
            rentalPackage: searchData.rentalPackage || "",
          }}
          onSearch={handleModifySearch}
        />

        <div className="content-grid">
          <section className="ride-selection" aria-label="Choose a ride">
            {searchData.tripType === "rental" ? (
              <div className="hourly-packages-slider-container">
                <button
                  type="button"
                  className="hourly-packages-arrow left"
                  onClick={() => scrollPackages("left")}
                  aria-label="Previous packages"
                >
                  &lt;
                </button>
                <div className="hourly-packages-track-wrapper" ref={packageScrollRef}>
                  <ul className="hourly-packages-track">
                    {[
                      { key: "1hr-10km", label: "1 Hour-10 Kms" },
                      { key: "2hr-20km", label: "2 Hour-20 Kms" },
                      { key: "3hr-30km", label: "3 Hour-30 Kms" },
                      { key: "4hr-40km", label: "4 Hour-40 Kms" },
                      { key: "5hr-50km", label: "5 Hour-50 Kms" },
                      { key: "6hr-60km", label: "6 Hour-60 Kms" },
                      { key: "7hr-70km", label: "7 Hour-70 Kms" },
                      { key: "8hr-80km", label: "8 Hour-80 Kms" },
                      { key: "9hr-90km", label: "9 Hour-90 Kms" },
                      { key: "10hr-100km", label: "10 Hour-100 Kms" }
                    ].map((pkg) => (
                      <li
                        key={pkg.key}
                        className={`hourly-packages-item ${(searchData.rentalPackage || "4hr-40km") === pkg.key ? "active" : ""}`}
                        onClick={() => {
                          handleModifySearch({
                            ...searchData,
                            rentalPackage: pkg.key
                          });
                        }}
                      >
                        {pkg.label}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  className="hourly-packages-arrow right"
                  onClick={() => scrollPackages("right")}
                  aria-label="Next packages"
                >
                  &gt;
                </button>
              </div>
            ) : (
              <TrustBadgeList badges={TRUST_BADGES} />
            )}

            <div className="ride-selection__header">
              <div className="ride-selection__heading">
                <IconCarSide className="ride-selection__heading-icon" />
                <div>
                  <h2 className="ride-selection__title">Choose a ride</h2>
                  <p className="ride-selection__subtitle">
                    All prices are inclusive of taxes &amp; fees
                  </p>
                </div>
              </div>
              {status === "success" && (
                <SortControl sortBy={sortBy} onChange={setSortBy} />
              )}
            </div>

            {status === "loading" && (
              <CabListSkeleton count={INITIAL_VISIBLE_COUNT} />
            )}

            {status === "error" && (
              <CabListError
                message={errorMessage || "We couldn't load cabs for this route. Please try again."}
                onRetry={fetchCabs}
              />
            )}

            {status === "success" && (
              <>
                <RideOptionList
                  options={visibleCabs}
                  selectedCabId={selectedCabId}
                  onSelect={handleSelectCab}
                />
                {/* IntersectionObserver Target */}
                {hasMoreCabs && (
                  <div
                    ref={sentinelRef}
                    className="infinite-scroll-sentinel"
                    style={{ height: "1rem", margin: "1rem 0" }}
                    aria-hidden="true"
                  />
                )}
              </>
            )}
          </section>

          <BookingSummaryPanel
            trip={{
              type: searchData.tripType || "one-way",
              rentalPackage: searchData.rentalPackage || "",
              returnDate: searchData.returnDate || "",
              from: { city: searchData.pickup || searchData.from || "" },
              to: { city: searchData.drop || searchData.to || "" },
              dateTime: `${searchData.pickupDate || searchData.journeyDate || ""} ${searchData.pickupTime || ""}`,
              travellers: searchData.travellers || "1",
            }}
            selectedCab={selectedCab}
            onProceed={handleProceed}
          />
        </div>

        <InternalLinkSection title={staticPopularRoutes.title} description={staticPopularRoutes.description}>
          <PopularRoutes routes={displayPopularRoutes} ariaLabel={staticPopularRoutes.title} />
        </InternalLinkSection>
      </main>
      <Footer />
    </div>
  );
}
