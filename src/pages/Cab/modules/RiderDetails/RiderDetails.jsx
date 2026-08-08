import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  MdSecurity,
  MdCurrencyRupee,
  MdAccessTime,
  MdPerson,
  MdEmail,
  MdDirectionsCar,
  MdVerified,
  MdSupportAgent,
  MdLocationOn,
  MdLuggage,
  MdChildCare,
  MdFlightLand,
  MdAccessible,
  MdLockOutline,
  MdArrowForward,
  MdAcUnit,
  MdLocalTaxi,
  MdAirlineSeatReclineNormal,
  MdLocalGasStation,
  MdSettings,
  MdStar,
  MdPhone,
  MdLanguage,
  MdCheckCircle,
  MdCalendarMonth,
  MdClose,
  MdInfo,
  MdRestaurant,
  MdCancel,
  MdRule,
} from "react-icons/md";
import { FaChevronDown } from "react-icons/fa";
import Header from "../../../../components/common/Header/Header";

import { defaultRider, money } from "../../shared/cabData";
import { useCountries } from "../../../../hooks/useCountries";
import BookingLayout from "./BookingLayout";
import "./RiderDetails.css";

export default function RiderDetails({ cabBooking, rider, setRider }) {
  const { countries } = useCountries();
  const [isGenderOpen, setIsGenderOpen] = useState(false);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const [showFareBreakup, setShowFareBreakup] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  const genderOptions = ["Male", "Female", "Other"];
  const navigate = useNavigate();
  const location = useLocation();

  const effectiveCabBooking = useMemo(() => {
    if (location.state?.cab || location.state?.tripType) return location.state;
    if (cabBooking?.cab || cabBooking?.tripType) return cabBooking;
    try {
      const storedBooking = sessionStorage.getItem("yt_cab_booking");
      if (storedBooking) {
        const parsed = JSON.parse(storedBooking);
        if (parsed?.cab || parsed?.tripType) return parsed;
      }
      const storedSearch = sessionStorage.getItem("yt_cab_search");
      if (storedSearch) {
        const parsedSearch = JSON.parse(storedSearch);
        if (parsedSearch) return { search: parsedSearch, tripType: parsedSearch.tripType };
      }
    } catch { }
    return cabBooking;
  }, [location.state, cabBooking]);

  const currentRider = rider || defaultRider;
  const cab = effectiveCabBooking?.cab;
  const activeTripTypeId = useMemo(() => {
    const raw =
      effectiveCabBooking?.backendRequest?.tripType ||
      effectiveCabBooking?.tripType ||
      effectiveCabBooking?.search?.tripType ||
      effectiveCabBooking?.cab?.tripType;

    if (typeof raw === "number") return raw;
    if (typeof raw === "string") {
      const lower = raw.toLowerCase();
      if (lower.includes("round")) return 2;
      if (lower.includes("rental") || lower.includes("hourly") || lower.includes("local")) return 3;
      if (lower.includes("airport")) return 4;
      if (lower.includes("outstation")) return 5;
    }
    return 1;
  }, [effectiveCabBooking]);

  const [selectedTripTypeId, setSelectedTripTypeId] = useState(activeTripTypeId);

  // Resolve Pickup & Drop location details for timeline
  const pickupCity = useMemo(() => {
    return (
      effectiveCabBooking?.backendRequest?.routes?.[0]?.source?.name ||
      effectiveCabBooking?.pickup ||
      effectiveCabBooking?.from ||
      effectiveCabBooking?.search?.pickup ||
      effectiveCabBooking?.search?.from ||
      effectiveCabBooking?.cab?.pickup ||
      "New Delhi"
    );
  }, [effectiveCabBooking]);

  const pickupAddress = useMemo(() => {
    return (
      effectiveCabBooking?.backendRequest?.routes?.[0]?.source?.address ||
      effectiveCabBooking?.pickupAddress ||
      `${pickupCity}, India`
    );
  }, [effectiveCabBooking, pickupCity]);

  const dropCity = useMemo(() => {
    return (
      effectiveCabBooking?.backendRequest?.routes?.[0]?.destination?.name ||
      effectiveCabBooking?.drop ||
      effectiveCabBooking?.to ||
      effectiveCabBooking?.search?.drop ||
      effectiveCabBooking?.search?.to ||
      effectiveCabBooking?.cab?.drop ||
      "Agra"
    );
  }, [effectiveCabBooking]);

  const dropAddress = useMemo(() => {
    return (
      effectiveCabBooking?.backendRequest?.routes?.[0]?.destination?.address ||
      effectiveCabBooking?.dropAddress ||
      `${dropCity}, India`
    );
  }, [effectiveCabBooking, dropCity]);

  useEffect(() => {
    if (activeTripTypeId) {
      setSelectedTripTypeId(activeTripTypeId);
    }
  }, [activeTripTypeId]);

  // Modal State for Cab Details & Policies
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState("cabDetail");

  const tripTypes = useMemo(
    () => [
      { id: 1, key: "one-way", title: "One Way", icon: <MdDirectionsCar /> },
      { id: 2, key: "round-trip", title: "Round Trip", icon: <MdCalendarMonth /> },
      { id: 3, key: "rental", title: "Hourly Rental", icon: <MdLocalTaxi /> },
      { id: 4, key: "airport", title: "Airport Transfer", icon: <MdFlightLand /> },
      { id: 5, key: "outstation", title: "Outstation", icon: <MdLocationOn /> },
    ],
    []
  );

  const displayTripTypeTitle = useMemo(() => {
    const raw =
      selectedTripTypeId ||
      effectiveCabBooking?.tripType ||
      effectiveCabBooking?.search?.tripType ||
      effectiveCabBooking?.backendRequest?.tripType ||
      effectiveCabBooking?.cab?.tripType ||
      1;

    if (raw === 1 || raw === "1" || raw === "one-way" || raw === "one") return "One Way";
    if (raw === 2 || raw === "2" || raw === "round-trip" || raw === "round") return "Round Trip";
    if (raw === 3 || raw === "3" || raw === "rental" || raw === "hourly" || raw === "local") return "Hourly Rental";
    if (raw === 4 || raw === "4" || raw === "airport") return "Airport Transfer";
    if (raw === 5 || raw === "5" || raw === "outstation") return "Outstation";

    if (typeof raw === "string") {
      return raw
        .replace(/-/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
    }
    return "One Way";
  }, [selectedTripTypeId, effectiveCabBooking]);

  const selectedTrip = useMemo(() => {
    const found = tripTypes.find((t) => t.title.toLowerCase() === displayTripTypeTitle.toLowerCase());
    if (found) return found;

    return {
      id: 99,
      key: displayTripTypeTitle.toLowerCase().replace(/\s+/g, "-"),
      title: displayTripTypeTitle,
      icon: <MdDirectionsCar />,
    };
  }, [displayTripTypeTitle, tripTypes]);

  const modalTabs = [
    { key: "cabDetail", label: "Cab Details", icon: <MdDirectionsCar /> },
    { key: "inclusions", label: "Inclusions", icon: <MdCheckCircle /> },
    { key: "exclusions", label: "Exclusions", icon: <MdCancel /> },
    { key: "meals", label: "Meals & Rest", icon: <MdRestaurant /> },
    { key: "luggage", label: "Luggage Policy", icon: <MdLuggage /> },
    { key: "cancellation", label: "Cancellation Policy", icon: <MdSecurity /> },
    { key: "other", label: "Other Rules", icon: <MdRule /> },
  ];

  const driverDetails = cab?.backendRate?.driver || null;

  const inclusions = cab?.backendRate?.inclusions || [];
  const exclusions = cab?.backendRate?.exclusions || [];

  const rawImportantInfo =
    cab?.importantInformation ||
    cab?.instructions ||
    cab?.terms ||
    cab?.backendRate?.importantInformation ||
    cab?.backendRate?.instructions ||
    cab?.backendRate?.terms;

  const importantInformation = useMemo(() => {
    if (Array.isArray(rawImportantInfo) && rawImportantInfo.length > 0) {
      return rawImportantInfo.map((item, idx) => {
        if (typeof item === "string") {
          return {
            title: `Term ${idx + 1}`,
            icon: idx === 0 ? <MdLocationOn /> : idx === 1 ? <MdDirectionsCar /> : <MdVerified />,
            description: item,
          };
        }
        return {
          title: item.title || item.heading || `Information ${idx + 1}`,
          icon: item.icon || <MdVerified />,
          description: item.description || item.text || item.info || "Follow driver and booking instructions.",
        };
      });
    }

    if (typeof rawImportantInfo === "string" && rawImportantInfo.trim()) {
      return [
        {
          title: "Supplier Instructions",
          icon: <MdVerified />,
          description: rawImportantInfo,
        },
        {
          title: "Luggage Policy",
          icon: <MdLuggage />,
          description: `Capacity: Up to ${cab?.bagCapacity || 2} bags. Extra luggage may require a larger vehicle.`,
        },
        {
          title: "Safety",
          icon: <MdVerified />,
          description: "All partner drivers are KYC verified with GPS-enabled trips and 24x7 helpline support.",
        },
      ];
    }

    return [
      {
        title: "Pickup Details",
        icon: <MdLocationOn />,
        description: "Driver details will be shared prior to departure. Please keep your mobile reachable.",
      },
      {
        title: "Cab Usage & KM Limit",
        icon: <MdDirectionsCar />,
        description: cab?.extraKmRate
          ? `Included distance as per fare. Extra kilometers charged at ₹${cab.extraKmRate}/km.`
          : "Fare includes fixed distance & time limit. Extra kilometers/hours charged separately.",
      },
      {
        title: "Luggage Policy",
        icon: <MdLuggage />,
        description: `Capacity: Up to ${cab?.bagCapacity || 2} medium bags (${cab?.seatingCapacity || 4} Passengers).`,
      },
      {
        title: "Safety & Hygiene",
        icon: <MdVerified />,
        description: "Sanitized cabs, KYC verified partner drivers with real-time GPS tracking.",
      },
      {
        title: "Toll & State Taxes",
        icon: <MdCurrencyRupee />,
        description: cab?.feeQuote?.tollParking
          ? `Toll & Parking estimated at ₹${cab.feeQuote.tollParking}. Extra waiting payable directly.`
          : "Tolls, state taxes & parking charges as applicable during the journey.",
      },
    ];
  }, [rawImportantInfo, cab?.bagCapacity, cab?.seatingCapacity, cab?.extraKmRate, cab?.feeQuote?.tollParking]);

  const cabDetails = {
    image: cab?.image || "",
    name: cab?.name || "",
    type: cab?.type || "",
    fuel: cab?.fuelType || cab?.backendRate?.cab?.fuelType || "Not provided",
    transmission: cab?.backendRate?.cab?.transmission || "Not provided",
    seats: cab?.seats || cab?.backendRate?.cab?.seatingCapacity || 0,
    luggage: cab?.bagCapacity ? `${cab.bagCapacity} bags` : "Not provided",
    ac: cab?.backendRate?.cab?.ac === true ? "Air Conditioned" : "Not provided",
    year: cab?.backendRate?.cab?.year || "Not provided",
  };

  const money = (val) => {
    const num = Number(val);
    if (isNaN(num) || num <= 0) return "₹0";
    return `₹${num.toLocaleString("en-IN")}`;
  };

  const rawBaseFare = Number(
    cab?.fare ||
    cab?.feeQuote?.baseFare ||
    cab?.backendRate?.fare?.totalAmount ||
    cab?.backendRate?.fare?.baseFare ||
    effectiveCabBooking?.fare?.baseFare ||
    effectiveCabBooking?.fare ||
    0
  );

  const rawTaxes = Number(cab?.feeQuote?.convenienceFeeAndTaxes || 0);
  const rawToll = Number(cab?.feeQuote?.tollParking || 0);
  const rawDriver = Number(cab?.feeQuote?.driverAllowance || 0);

  const fareSummary = {
    baseFare: rawBaseFare,
    taxes: rawTaxes,
    tollParking: rawToll,
    driverAllowance: rawDriver,
    discount: 0,
  };

  const availableCoupon = null;

  const grandTotal = rawBaseFare + rawTaxes + rawToll + rawDriver;

  const rawCancelPolicy = cab?.cancellationPolicy || cab?.backendRate?.cancellationPolicy;

  const cancellationPolicy = useMemo(() => {
    if (Array.isArray(rawCancelPolicy) && rawCancelPolicy.length > 0) {
      return rawCancelPolicy.map((item, idx) => ({
        time: typeof item === "string" ? `Rule ${idx + 1}` : (item.time || item.duration || item.title || `Rule ${idx + 1}`),
        charge: typeof item === "string" ? item : (item.charge || item.policy || item.description || "As per supplier terms"),
        type: typeof item === "object" && item.type ? item.type : (idx === 0 ? "success" : idx === 1 ? "warning" : "danger"),
      }));
    }
    if (typeof rawCancelPolicy === "string" && rawCancelPolicy.trim()) {
      return [
        {
          time: "Supplier Cancellation Terms",
          charge: rawCancelPolicy,
          type: "success",
        },
      ];
    }
    return [
      {
        time: "More than 24 Hours",
        charge: "Free Cancellation",
        type: "success",
      },
      {
        time: "12 - 24 Hours",
        charge: "25% Charge",
        type: "warning",
      },
      {
        time: "6 - 12 Hours",
        charge: "50% Charge",
        type: "warning",
      },
      {
        time: "Less than 6 Hours",
        charge: "100% Charge",
        type: "danger",
      },
    ];
  }, [rawCancelPolicy]);

  const rawReviews = cab?.reviews || cab?.backendRate?.reviews || cab?.backendRate?.cab?.reviews;
  const rawRatingBreakdown = cab?.ratingBreakdown || cab?.backendRate?.ratingBreakdown;
  const averageRating = cab?.rating || cab?.backendRate?.rating || cab?.backendRate?.cab?.rating || 4.8;
  const totalReviewCount = cab?.reviewCount || cab?.backendRate?.reviewCount || 1284;

  const reviews = useMemo(() => {
    if (Array.isArray(rawReviews) && rawReviews.length > 0) {
      return rawReviews.map((rev, index) => ({
        id: rev.id || index + 1,
        name: rev.name || rev.userName || rev.user || `Verified User ${index + 1}`,
        date: rev.date || rev.createdAt || "Recent Booking",
        trip: rev.trip || rev.route || `${cab?.name || cab?.type || "Cab"} Trip`,
        rating: Number(rev.rating || rev.stars || 5),
        text: rev.text || rev.comment || rev.review || "Great experience! Driver was prompt and drive was very comfortable.",
      }));
    }
    return [
      {
        id: 1,
        name: "Vikram Mehta",
        date: "2 days ago",
        trip: `${cab?.name || "Outstation"} Cab`,
        rating: 5,
        text: "Excellent service! The car arrived 10 mins early and was completely clean. Driver was professional.",
      },
      {
        id: 2,
        name: "Ananya Roy",
        date: "5 days ago",
        trip: `${cab?.name || "Airport"} Transfer`,
        rating: 5,
        text: "Smooth journey, transparent pricing with no hidden charges. Highly recommended for family trips.",
      },
    ];
  }, [rawReviews, cab?.name, cab?.type]);

  const ratingBreakdown = useMemo(() => {
    if (Array.isArray(rawRatingBreakdown) && rawRatingBreakdown.length > 0) {
      return rawRatingBreakdown;
    }
    return [
      { label: "Cleanliness & Hygiene", value: 96 },
      { label: "Driver Punctuality", value: 98 },
      { label: "Vehicle Condition", value: 94 },
      { label: "Value for Money", value: 92 },
    ];
  }, [rawRatingBreakdown]);

  const update = (key, value) =>
    setRider?.((current) => ({ ...current, [key]: value }));

  const addInstructionTag = (tagType) => {
    let template = "";
    if (tagType === "Airport pickup") {
      template = `Flight Name & Number: \n- Arrival Gate No: \n- Flight Arrival Time: \n- Terminal No: `;
    } else if (tagType === "I'll carry extra luggage") {
      template = `Extra luggage count: 2 large bags. Please assign cab with ample boot space.`;
    } else if (tagType === "Need child seat") {
      template = `Require 1 child safety seat installed in the cab.`;
    } else if (tagType === "Elderly assistance") {
      template = `Elderly passenger travelling. Wheelchair/ramp or pickup assistance needed.`;
    } else {
      template = tagType;
    }

    const existing = currentRider.instructions || "";
    if (existing.includes(template)) return;
    const combined = existing ? `${existing.trim()}\n${template}` : template;
    update("instructions", combined);
  };

  const handleApplyCoupon = () => {
    if (availableCoupon && couponCode.trim().toUpperCase() === availableCoupon.code) {
      setAppliedCoupon(availableCoupon);
    } else {
      setAppliedCoupon(null);
    }
  };

  const payableAmount = grandTotal - (appliedCoupon?.discount || 0);

  const handleSaveAndContinue = () => {
    const phone = String(currentRider.phone || "").replace(/\D/g, "");
    const name = String(currentRider.name || "").trim().slice(0, 25);
    const gender = String(currentRider.gender || "").trim();
    const pickup = String(currentRider.pickupLocation || "").trim();

    if (!name || name.length > 25 || phone.length !== 10 || !gender || !pickup) {
      const missing = [];
      if (!name) missing.push("Traveller Name");
      else if (name.length > 25) missing.push("Traveller Name (max 25 characters)");
      if (phone.length !== 10) missing.push("10-Digit Mobile Number");
      if (!gender) missing.push("Gender");
      if (!pickup) missing.push("Pickup Location");

      setPopupMessage(`Contact details    MANDATORY DETAILS (${missing.join(", ")})  PLEASE FILL THE DETAILS`);
      setShowErrorPopup(true);
      return;
    }

    update("phone", phone);
    setShowErrorPopup(false);
    navigate("/cab/review");
  };
  const dropdownRef = useRef(null);
  const countryRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsGenderOpen(false);
      }
      if (countryRef.current && !countryRef.current.contains(event.target)) {
        setIsCountryOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const backendCountryCode = cab?.countryCode || cab?.backendRate?.countryCode || cab?.backendRate?.cab?.countryCode || "+91";

  const selectedCountry = useMemo(() => {
    const codeToMatch = currentRider.countryCode || backendCountryCode;
    return (
      countries.find((c) => c.dialCode === codeToMatch) ||
      countries.find((c) => c.dialCode === "+91") ||
      countries[0]
    );
  }, [countries, currentRider.countryCode, backendCountryCode]);

  const filteredCountries = useMemo(() => {
    if (!countrySearch.trim()) return countries;
    const q = countrySearch.toLowerCase();
    return countries.filter(
      (c) =>
        (c.name?.common || "").toLowerCase().includes(q) ||
        (c.dialCode || "").includes(q) ||
        (c.cca2 || "").toLowerCase().includes(q)
    );
  }, [countries, countrySearch]);

  /* ============================
     STICKY SIDEBAR CONTENT
     (Fare Summary, Coupon, Payment, Grand Total)
     Rendered inside BookingLayout's `sidebar` slot.
  ============================= */
  const sidebarContent = (
    <aside
      className="sb-card sb-summary-card sb-rider-summary-card"
      aria-labelledby="summary-heading"
    >


      <div className="sb-rider-route-timeline" aria-label="Route breakdown">
        <div className="sb-rider-timeline-item">
          <div className="sb-rider-node sb-rider-node-start"></div>
          <div className="sb-rider-timeline-text">
            <h6>{pickupCity}</h6>
            <p>{pickupAddress}</p>
          </div>
        </div>
        <div className="sb-rider-timeline-connector"></div>
        <div className="sb-rider-timeline-item">
          <div className="sb-rider-node sb-rider-node-end">
            <MdLocationOn className="sb-rider-node-marker" />
          </div>
          <div className="sb-rider-timeline-text">
            <h6>{dropCity}</h6>
            <p>{dropAddress}</p>
          </div>
        </div>
      </div>

      <section className="sb-rider-coupon-card">
        <div className="sb-rider-sidebar-title">
          <h4>Apply Coupon</h4>
        </div>

        {!appliedCoupon ? (
          <>
            <div className="sb-rider-coupon-input-group">
              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />

              <button type="button" onClick={handleApplyCoupon}>
                Apply
              </button>
            </div>

            <small>
              Offers will be applied from the supplier quote.
            </small>
          </>
        ) : (
          <div className="sb-rider-coupon-success">
            <div>
              <strong>{appliedCoupon.code}</strong>

              <p>Coupon applied successfully</p>
            </div>

            <span>-{money(appliedCoupon.discount)}</span>
          </div>
        )}
      </section>

      <div className="sb-summary-row sb-rider-summary-row">
        <span className="sb-row-label">Estimated arrival</span>
        <span className="sb-row-value">{cab?.eta || ""}</span>
      </div>

      <hr className="sb-summary-separator" />

    </aside>
  );

  return (
    <>
      <Header />
      
      {showErrorPopup && (
        <div className="sb-popup-overlay">
          <div className="sb-popup-card">
            <MdInfo className="sb-popup-icon" />
            <p>{popupMessage}</p>
            <button onClick={() => setShowErrorPopup(false)}>OK</button>
          </div>
        </div>
      )}

      <main className="sb-container">
        <section className="review-header-box">
          <h1 className="review-heading">Review Your Booking</h1>
        </section>

        <BookingLayout sidebar={sidebarContent}>
          {/* =========== Trip Type (compact) =========== */}
          
          {/* =========== Cab & Driver Card (compact, image left) =========== */}
          <section className="sb-card sb-rider-cab-compact">
            <div className="sb-rider-cab-row">
              <div className="sb-rider-cab-thumb">
                <img src={cabDetails.image} alt={cabDetails.name} />
              </div>

              <div className="sb-rider-cab-info">
                <h3>{cabDetails.name}</h3>
                <div className="sb-rider-trip-badge-sm">
                  <span className="sb-rider-trip-badge-icon">{selectedTrip.icon}</span>
                  <span>{displayTripTypeTitle}</span>
                </div>
                <div className="sb-rider-cab-specs-inline">
                  <span><MdAirlineSeatReclineNormal /> {cabDetails.seats}</span>
                  <span><MdLuggage /> {cabDetails.luggage}</span>
                  {/* <span><MdAcUnit /> {cabDetails.ac}</span> */}
                </div>
              </div>

              <button
                type="button"
                className="sb-rider-details-btn"
                onClick={() => setShowDetailsModal(true)}
              >
                Details & Policies
              </button>
            </div>

            {/* Driver Profile (inline) */}
          
          </section>

          {/* Contact Details Form Card */}
          <section
            className="sb-card sb-rider-card sb-rider-contact-card-custom"
            aria-labelledby="form-heading"
          >
            <div className="sb-rider-card-header">
              <div className="sb-title-icon-container" style={{ background: "linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)", color: "#3730a3", width: "42px", height: "42px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <MdPerson className="sb-title-icon" style={{ fontSize: "22px" }} />
              </div>
              <div>
                <h2 id="form-heading" className="sb-card-title" style={{ fontSize: "20px", fontWeight: "700", color: "#0f172a", margin: 0 }}>
                  Contact details
                </h2>
                <p className="sb-card-subtitle" style={{ fontSize: "13px", color: "#64748b", margin: "2px 0 0 0" }}>
                  We'll share ride details and driver contact on this number
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="sb-rider-form-grid"
            >
              {/* Traveller Name */}
              <div className="sb-rider-field-block">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <label htmlFor="rider-name" style={{ margin: 0 }}>
                    Traveller Name <span className="sb-rider-required" style={{ color: "#dc2626" }}>*</span>
                  </label>
                  <span style={{ fontSize: "11px", fontWeight: "600", color: (currentRider.name || "").length >= 25 ? "#dc2626" : "#64748b" }}>
                    {(currentRider.name || "").length}/25
                  </span>
                </div>

                <div className="sb-rider-icon-input-wrapper">
                  <MdPerson className="sb-rider-input-left-icon" />
                  <input
                    id="rider-name"
                    type="text"
                    maxLength={25}
                    value={currentRider.name || ""}
                    onChange={(event) => {
                      const val = event.target.value.slice(0, 25);
                      update("name", val);
                    }}
                    placeholder="Enter full name (max 25 characters)"
                    required
                  />
                </div>
                {(currentRider.name || "").length >= 25 && (
                  <span style={{ fontSize: "12px", color: "#dc2626", marginTop: "4px", display: "block", fontWeight: "500" }}>
                    Maximum 25 characters allowed
                  </span>
                )}
              </div>

              {/* Mobile */}
              <div className="sb-rider-field-block">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <label htmlFor="rider-phone" style={{ margin: 0 }}>
                    Mobile Number <span className="sb-rider-required" style={{ color: "#dc2626" }}>*</span>
                  </label>
                  <span style={{ fontSize: "11px", fontWeight: "600", color: "#64748b" }}>
                    10 digits required
                  </span>
                </div>

                <div className="sb-rider-prefix-wrapper" style={{ position: "relative" }}>
                  <div className="sb-rider-country-dropdown" ref={countryRef} style={{ position: "relative" }}>
                    <button
                      type="button"
                      className="sb-rider-country-btn"
                      onClick={() => setIsCountryOpen((prev) => !prev)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "10px 14px",
                        background: "transparent",
                        borderRight: "1px solid #cbd5e1",
                        cursor: "pointer",
                        fontWeight: "600",
                        fontSize: "14px",
                        color: "#1e293b",
                        border: "none",
                        outline: "none"
                      }}
                    >
                      <span>{selectedCountry?.flag || "🇮🇳"} {currentRider.countryCode || "+91"} {selectedCountry?.cca3 || selectedCountry?.cca2 || "IND"}</span>
                      <FaChevronDown style={{ fontSize: "10px", color: "#64748b", transform: isCountryOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s ease" }} />
                    </button>

                    {isCountryOpen && (
                      <div
                        className="sb-rider-country-menu"
                        style={{
                          position: "absolute",
                          top: "calc(100% + 4px)",
                          left: 0,
                          zIndex: 1000,
                          width: "250px",
                          maxHeight: "260px",
                          background: "#ffffff",
                          border: "1px solid #cbd5e1",
                          borderRadius: "12px",
                          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
                          padding: "6px"
                        }}
                      >
                        <input
                          type="text"
                          placeholder="Search country..."
                          value={countrySearch}
                          onChange={(e) => setCountrySearch(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            width: "100%",
                            padding: "6px 10px",
                            fontSize: "12px",
                            borderRadius: "6px",
                            border: "1px solid #cbd5e1",
                            outline: "none",
                            marginBottom: "6px"
                          }}
                        />
                        <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                          {filteredCountries.map((c) => (
                            <div
                              key={c.cca2 + (c.dialCode || "")}
                              onClick={() => {
                                update("countryCode", c.dialCode || "+91");
                                setIsCountryOpen(false);
                                setCountrySearch("");
                              }}
                              style={{
                                padding: "8px 10px",
                                fontSize: "13px",
                                fontWeight: "500",
                                color: (currentRider.countryCode || "+91") === c.dialCode ? "#2563eb" : "#334155",
                                background: (currentRider.countryCode || "+91") === c.dialCode ? "#eff6ff" : "transparent",
                                cursor: "pointer",
                                borderRadius: "6px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                transition: "background 0.15s ease"
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.background = "#f1f5f9")}
                              onMouseLeave={(e) => (e.currentTarget.style.background = (currentRider.countryCode || "+91") === c.dialCode ? "#eff6ff" : "transparent")}
                            >
                              <span>{c.flag ? `${c.flag} ` : ""}{c.name?.common || c.cca2}</span>
                              <span style={{ fontWeight: "600", color: "#64748b" }}>{c.dialCode} {c.cca3 || c.cca2}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <input
                    id="rider-phone"
                    type="tel"
                    maxLength={10}
                    value={currentRider.phone || ""}
                    onChange={(event) => {
                      const numericVal = event.target.value.replace(/\D/g, "").slice(0, 10);
                      update("phone", numericVal);
                    }}
                    placeholder="9876543210"
                    required
                    style={{ flex: 1, padding: "10px 14px", border: "none", outline: "none", fontSize: "14px", background: "transparent" }}
                  />
                  {currentRider.phone && currentRider.phone.length === 10 && (
                    <MdCheckCircle style={{ color: "#2563eb", fontSize: "18px", marginRight: "12px" }} />
                  )}
                </div>
                {currentRider.phone && currentRider.phone.length > 0 && currentRider.phone.length < 10 && (
                  <span style={{ fontSize: "12px", color: "#dc2626", marginTop: "4px", display: "block", fontWeight: "500" }}>
                    Please enter a valid 10-digit mobile number
                  </span>
                )}
              </div>

              {/* Email */}
              <div className="sb-rider-field-block">
                <label htmlFor="rider-email">
                  Email
                  <span className="sb-rider-optional-text"> (Optional)</span>
                </label>

                <div className="sb-rider-icon-input-wrapper">
                  <MdEmail className="sb-rider-input-left-icon" />

                  <input
                    id="rider-email"
                    type="email"
                    value={currentRider.email || ""}
                    onChange={(event) => update("email", event.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              {/* Gender */}
              <div className="sb-rider-field-block">
                <label>
                  Gender <span className="sb-rider-required" style={{ color: "#dc2626" }}>*</span>
                </label>

                <div className="sb-rider-dropdown" ref={dropdownRef}>
                  <button
                    type="button"
                    className={`sb-rider-dropdown-btn ${isGenderOpen ? "active" : ""
                      }`}
                    onClick={() => setIsGenderOpen((prev) => !prev)}
                  >
                    <span>{currentRider.gender || "Select Gender"}</span>

                    <FaChevronDown
                      className={`sb-rider-dropdown-arrow ${isGenderOpen ? "rotate" : ""
                        }`}
                    />
                  </button>

                  {isGenderOpen && (
                    <ul className="sb-rider-dropdown-menu">
                      {genderOptions.map((gender) => (
                        <li
                          key={gender}
                          className={`sb-rider-dropdown-item ${currentRider.gender === gender ? "selected" : ""
                            }`}
                          onClick={() => {
                            update("gender", gender);
                            setIsGenderOpen(false);
                          }}
                        >
                          {gender}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Pickup Location */}
              <div className="sb-rider-field-block sb-rider-full">
                <label htmlFor="pickup-location">
                  Pickup Location
                  <span className="sb-rider-required" style={{ color: "#dc2626" }}>*</span>
                </label>

                <input
                  id="pickup-location"
                  type="text"
                  value={currentRider.pickupLocation || ""}
                  onChange={(event) =>
                    update("pickupLocation", event.target.value)
                  }
                  placeholder="Enter pickup address or landmark"
                  required
                />
              </div>

              {/* Pickup Instructions */}
              <div className="sb-rider-field-block sb-rider-full">
                <label htmlFor="pickup-instructions">
                  Pickup Instructions
                  <span className="sb-rider-optional-text"> (Optional)</span>
                </label>

                <textarea
                  id="pickup-instructions"
                  rows={3}
                  value={currentRider.instructions || ""}
                  onChange={(event) =>
                    update("instructions", event.target.value)
                  }
                  placeholder="Gate number, landmark, luggage count or any special instructions..."
                />
              </div>
            </form>

            <div
              className="sb-rider-instruction-tags"
              aria-label="Quick instructions selection"
            >
              <button
                type="button"
                className="sb-rider-tag-btn"
                onClick={() => addInstructionTag("I'll carry extra luggage")}
              >
                <MdLuggage className="sb-rider-tag-icon" />{" "}
                <span>I'll carry extra luggage</span>
              </button>
              <button
                type="button"
                className="sb-rider-tag-btn"
                onClick={() => addInstructionTag("Need child seat")}
              >
                <MdChildCare className="sb-rider-tag-icon" />{" "}
                <span>Need child seat</span>
              </button>
              <button
                type="button"
                className="sb-rider-tag-btn"
                onClick={() => addInstructionTag("Airport pickup")}
              >
                <MdFlightLand className="sb-rider-tag-icon" />{" "}
                <span>Airport pickup (with flight info)</span>
              </button>
              <button
                type="button"
                className="sb-rider-tag-btn"
                onClick={() => addInstructionTag("Elderly assistance")}
              >
                <MdAccessible className="sb-rider-tag-icon" />{" "}
                <span>Elderly / Special assistance</span>
              </button>
            </div>

            <div className="sb-rider-form-actions" style={{ display: "flex", justifyContent: "flex-end", marginTop: "24px" }}>
              <button
                className="sb-continue-btn sb-rider-continue-btn"
                onClick={handleSaveAndContinue}
                style={{
                  background: "#1d4ed8",
                  color: "#ffffff",
                  padding: "12px 28px",
                  borderRadius: "10px",
                  fontWeight: "700",
                  fontSize: "15px",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  boxShadow: "0 4px 12px rgba(29, 78, 216, 0.25)",
                  transition: "all 0.2s ease"
                }}
              >
                <span>Save & Continue</span>
              </button>
            </div>
          </section>
        </BookingLayout>
      </main>

      {/* MakeMyTrip Style Cab Details & Policies Popup Modal */}
      {showDetailsModal && (
        <div className="sb-cab-modal-backdrop" onClick={() => setShowDetailsModal(false)}>
          <div className="sb-cab-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="sb-cab-modal-header">
              <div className="sb-cab-modal-title">
                <MdDirectionsCar className="modal-title-icon" />
                <div>
                  <h3>Cab Details & Booking Policies</h3>
                  <p>{cabDetails.name} • {selectedTrip.title}</p>
                </div>
              </div>
              <button type="button" className="sb-cab-modal-close-btn" onClick={() => setShowDetailsModal(false)} aria-label="Close modal">
                <MdClose />
              </button>
            </div>

            <div className="sb-cab-modal-nav-tabs">
              {modalTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`sb-cab-modal-tab-btn ${activeModalTab === tab.key ? "active" : ""}`}
                  onClick={() => setActiveModalTab(tab.key)}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="sb-cab-modal-body">
              {activeModalTab === "cabDetail" && (
                <div className="sb-modal-tab-content">
                  <h4>Vehicle Specifications & Features</h4>
                  <div className="sb-modal-spec-grid">
                    <div className="sb-modal-spec-item">
                      <MdDirectionsCar className="spec-icon" />
                      <div>
                        <label>Car Model</label>
                        <span>{cabDetails.name} ({cabDetails.year})</span>
                      </div>
                    </div>
                    <div className="sb-modal-spec-item">
                      <MdAirlineSeatReclineNormal className="spec-icon" />
                      <div>
                        <label>Seating Capacity</label>
                        <span>{cabDetails.seats}</span>
                      </div>
                    </div>
                    <div className="sb-modal-spec-item">
                      <MdLuggage className="spec-icon" />
                      <div>
                        <label>Luggage Space</label>
                        <span>{cabDetails.luggage}</span>
                      </div>
                    </div>
                    <div className="sb-modal-spec-item">
                      <MdAcUnit className="spec-icon" />
                      <div>
                        <label>Air Conditioning</label>
                        <span>{cabDetails.ac}</span>
                      </div>
                    </div>
                    <div className="sb-modal-spec-item">
                      <MdLocalGasStation className="spec-icon" />
                      <div>
                        <label>Fuel Type</label>
                        <span>{cabDetails.fuel}</span>
                      </div>
                    </div>
                    <div className="sb-modal-spec-item">
                      <MdSettings className="spec-icon" />
                      <div>
                        <label>Transmission</label>
                        <span>{cabDetails.transmission}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeModalTab === "inclusions" && (
                <div className="sb-modal-tab-content">
                  <h4>What is Included in Your Fare?</h4>
                  <ul className="sb-modal-check-list">
                    <li><MdCheckCircle className="check-icon" /> <span><strong>Base Fare & Distance:</strong> Covered for the complete booked route distance.</span></li>
                    <li><MdCheckCircle className="check-icon" /> <span><strong>Driver Allowance:</strong> Daily driver bata & wage charges included.</span></li>
                    <li><MdCheckCircle className="check-icon" /> <span><strong>Fuel Expenses:</strong> All fuel costs for the trip are fully covered.</span></li>
                    <li><MdCheckCircle className="check-icon" /> <span><strong>GST & Taxes:</strong> Standard government service taxes included.</span></li>
                    <li><MdCheckCircle className="check-icon" /> <span><strong>Trip Support:</strong> 24x7 helpline & live GPS trip monitoring.</span></li>
                  </ul>
                </div>
              )}

              {activeModalTab === "exclusions" && (
                <div className="sb-modal-tab-content">
                  <h4>What is NOT Included (Pay directly if applicable)?</h4>
                  <ul className="sb-modal-cross-list">
                    <li><MdCancel className="cross-icon" /> <span><strong>Toll & State Permits:</strong> Payable directly at toll booths as actuals.</span></li>
                    <li><MdCancel className="cross-icon" /> <span><strong>Parking Charges:</strong> Airport/railway station parking fees to be paid to driver.</span></li>
                    <li><MdCancel className="cross-icon" /> <span><strong>Extra Distance:</strong> Additional KM charges apply if route exceeds booked limit.</span></li>
                    <li><MdCancel className="cross-icon" /> <span><strong>Night Charges:</strong> Applicable if vehicle runs between 10 PM & 6 AM.</span></li>
                  </ul>
                </div>
              )}

              {activeModalTab === "meals" && (
                <div className="sb-modal-tab-content">
                  <h4>Meals & Driver Rest Policy</h4>
                  <div className="sb-modal-info-box">
                    <div className="sb-modal-info-card">
                      <MdRestaurant className="info-icon" />
                      <div>
                        <h5>Driver Meal Breaks</h5>
                        <p>For journeys longer than 4 hours, driver will take a 20-30 minute meal break at a clean highway eatery. Passengers do NOT need to pay for driver meals.</p>
                      </div>
                    </div>
                    <div className="sb-modal-info-card">
                      <MdCheckCircle className="info-icon green" />
                      <div>
                        <h5>Complimentary Refreshments</h5>
                        <p>2 Bottled Water bottles (500ml each) provided complimentary in cab upon pickup.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeModalTab === "luggage" && (
                <div className="sb-modal-tab-content">
                  <h4>Luggage & Capacity Guidelines</h4>
                  <ul className="sb-modal-bullet-list">
                    <li>Standard boot space supports up to 2 large suitcases (up to 25kg each) or 3 cabin trolleys.</li>
                    <li>Oversized luggage or extra bags must fit in trunk without blocking driver's rear view.</li>
                    <li>For extra heavy luggage, consider upgrading to an SUV vehicle type.</li>
                  </ul>
                </div>
              )}

              {activeModalTab === "cancellation" && (
                <div className="sb-modal-tab-content">
                  <h4>Cancellation & Refund Policy</h4>
                  <div className="sb-modal-timeline">
                    <div className="sb-modal-timeline-step green">
                      <span className="step-badge">Free</span>
                      <div>
                        <h5>Cancel 6+ Hours Before Pickup</h5>
                        <p>100% Full Refund credited to original payment mode.</p>
                      </div>
                    </div>
                    <div className="sb-modal-timeline-step orange">
                      <span className="step-badge warning">30% Fee</span>
                      <div>
                        <h5>Cancel 2 - 6 Hours Before Pickup</h5>
                        <p>30% Cancellation fee applies; 70% refunded.</p>
                      </div>
                    </div>
                    <div className="sb-modal-timeline-step red">
                      <span className="step-badge danger">No Refund</span>
                      <div>
                        <h5>Cancel Within 2 Hours / No Show</h5>
                        <p>Non-refundable once driver is dispatched.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeModalTab === "other" && (
                <div className="sb-modal-tab-content">
                  <h4>Important Travel Guidelines & Rules</h4>
                  <ul className="sb-modal-bullet-list">
                    <li><strong>ID Proof:</strong> Carrying valid Govt Photo ID (Aadhaar / Passport / Driving License) is mandatory.</li>
                    <li><strong>No Smoking / Alcohol:</strong> Smoking & alcohol consumption is strictly prohibited inside the vehicle.</li>
                    <li><strong>Driver Dispatch:</strong> Driver contact details & vehicle registration number will be sent 30 mins before pickup.</li>
                    <li><strong>AC Policy:</strong> AC will remain functional throughout the trip, except in steep hilly terrain where AC may be turned off for vehicle safety.</li>
                  </ul>
                </div>
              )}
            </div>

            <div className="sb-cab-modal-footer">
              <button type="button" className="sb-cab-modal-ok-btn" onClick={() => setShowDetailsModal(false)}>
                Got It, Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showErrorPopup && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(15, 23, 42, 0.65)",
          backdropFilter: "blur(4px)",
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px"
        }}>
          <div style={{
            background: "#ffffff",
            borderRadius: "20px",
            padding: "28px 32px",
            maxWidth: "420px",
            width: "100%",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            textAlign: "center",
            border: "1px solid #fee2e2"
          }}>
            <div style={{
              width: "56px",
              height: "56px",
              background: "#fef2f2",
              color: "#dc2626",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              margin: "0 auto 16px"
            }}>
              ⚠️
            </div>
            <h3 style={{ fontSize: "20px", fontWeight: "700", color: "#0f172a", margin: "0 0 10px" }}>
              Contact details not saved.
            </h3>
            <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.5", margin: "0 0 24px" }}>
              {popupMessage}
            </p>
            <button
              type="button"
              onClick={() => setShowErrorPopup(false)}
              style={{
                width: "100%",
                padding: "12px 20px",
                background: "#dc2626",
                color: "#ffffff",
                fontSize: "15px",
                fontWeight: "700",
                border: "none",
                borderRadius: "12px",
                cursor: "pointer",
                boxShadow: "0 4px 12px rgba(220, 38, 38, 0.25)",
                transition: "all 0.2s ease"
              }}
            >
              OK, FILL DETAIL
            </button>
          </div>
        </div>
      )}
    </>
  );
}
