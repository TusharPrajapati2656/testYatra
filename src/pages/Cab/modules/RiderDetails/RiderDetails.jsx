import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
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

  const effectiveCabBooking = useMemo(() => {
    if (cabBooking?.cab) return cabBooking;
    try {
      const stored = sessionStorage.getItem("yt_cab_booking");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.cab) return parsed;
      }
    } catch { }
    return cabBooking;
  }, [cabBooking]);

  const currentRider = rider || defaultRider;
  const cab = effectiveCabBooking?.cab;
  const activeTripTypeId = effectiveCabBooking?.backendRequest?.tripType || (effectiveCabBooking?.tripType === "round-trip" ? 2 : 1);
  const [selectedTripTypeId, setSelectedTripTypeId] = useState(activeTripTypeId);

  useEffect(() => {
    if (activeTripTypeId) {
      setSelectedTripTypeId(activeTripTypeId);
    }
  }, [activeTripTypeId]);

  const tripTypes = [
    {
      id: 1,
      title: "One Way",
      icon: <MdDirectionsCar />,
    },
    {
      id: 2,
      title: "Round Trip",
      icon: <MdCalendarMonth />,
    },
    {
      id: 3,
      title: "Airport Transfer",
      icon: <MdFlightLand />,
    },
    {
      id: 4,
      title: "Local Rental",
      icon: <MdLocalTaxi />,
    },
    {
      id: 5,
      title: "Outstation",
      icon: <MdLocationOn />,
    },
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

  const addInstructionTag = (text) => {
    const existing = currentRider.instructions || "";
    const combined = existing ? `${existing.trim()}, ${text}` : text;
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
    const name = String(currentRider.name || "").trim();
    const gender = String(currentRider.gender || "").trim();
    const pickup = String(currentRider.pickupLocation || "").trim();

    if (!name || phone.length !== 10 || !gender || !pickup) {
      const missing = [];
      if (!name) missing.push("Traveller Name");
      if (phone.length !== 10) missing.push("10-Digit Mobile Number");
      if (!gender) missing.push("Gender");
      if (!pickup) missing.push("Pickup Location");

      setPopupMessage(`Please fill in all mandatory contact details: ${missing.join(", ")}.`);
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
        <span className="sb-row-label">Fare</span>
        <span className="sb-row-value sb-rider-fare-value">
          {money(cab?.fare || 0)}
        </span>
      </div>

      <div className="sb-summary-row sb-rider-summary-row">
        <span className="sb-row-label">Estimated arrival</span>
        <span className="sb-row-value">{cab?.eta || ""}</span>
      </div>

      <hr className="sb-summary-separator" />

      <div className="sb-rider-route-timeline" aria-label="Route breakdown">
        <div className="sb-rider-timeline-item">
          <div className="sb-rider-node sb-rider-node-start"></div>
          <div className="sb-rider-timeline-text">
            <h6>{cabBooking?.backendRequest?.routes?.[0]?.source?.name || ""}</h6>
            <p>{cabBooking?.backendRequest?.routes?.[0]?.source?.address || ""}</p>
          </div>
        </div>
        <div className="sb-rider-timeline-connector"></div>
        <div className="sb-rider-timeline-item">
          <div className="sb-rider-node sb-rider-node-end">
            <MdLocationOn className="sb-rider-node-marker" />
          </div>
          <div className="sb-rider-timeline-text">
            <h6>{cabBooking?.backendRequest?.routes?.[0]?.destination?.name || ""}</h6>
            <p>{cabBooking?.backendRequest?.routes?.[0]?.destination?.address || ""}</p>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <Header />

      <main className="sb-container">
        <section className="review-header-box">
          <h1 className="review-heading">Review Your Booking</h1>
        </section>

        <BookingLayout sidebar={sidebarContent}>
          <section className="sb-card sb-rider-trip-section">
            <div className="sb-rider-trip-header">
              <h2>Trip Type</h2>

              <p>Select your preferred trip category</p>
            </div>

            <div className="sb-rider-trip-grid">
              {tripTypes.map((trip) => (
                <div
                  key={trip.id}
                  className={`sb-rider-trip-card ${selectedTripTypeId === trip.id ? "active" : ""}`}
                  onClick={() => setSelectedTripTypeId(trip.id)}
                  style={{ cursor: "pointer" }}
                >
                  <span className="sb-rider-trip-icon">{trip.icon}</span>

                  <span className="sb-rider-trip-title">{trip.title}</span>
                </div>
              ))}
            </div>
          </section>

          {/* =========== Cab details Section  =========== */}

          <section className="sb-card sb-rider-driver-card">
            <div className="sb-rider-driver-header">
              <div>
                <h2>Driver & Cab Details</h2>

                <p>Your assigned vehicle information</p>
              </div>

              <span className="sb-rider-driver-badge">Confirmed Booking</span>
            </div>

            <div className="sb-rider-driver-layout">
              <div className="sb-rider-cab-preview">
                <img src={cabDetails.image} alt={cabDetails.name} />

                <h3>{cabDetails.name}</h3>

                <span>{cabDetails.type}</span>
              </div>

              <div className="sb-rider-driver-content">
                <div className="sb-rider-spec-grid">
                  <div className="sb-rider-spec-card">
                    <MdLocalGasStation />

                    <div>
                      <small>Fuel</small>

                      <strong>{cabDetails.fuel}</strong>
                    </div>
                  </div>

                  <div className="sb-rider-spec-card">
                    <MdSettings />

                    <div>
                      <small>Transmission</small>

                      <strong>{cabDetails.transmission}</strong>
                    </div>
                  </div>

                  <div className="sb-rider-spec-card">
                    <MdAirlineSeatReclineNormal />

                    <div>
                      <small>Seats</small>

                      <strong>{cabDetails.seats}</strong>
                    </div>
                  </div>

                  <div className="sb-rider-spec-card">
                    <MdLuggage />

                    <div>
                      <small>Luggage</small>

                      <strong>{cabDetails.luggage}</strong>
                    </div>
                  </div>

                  <div className="sb-rider-spec-card">
                    <MdAcUnit />

                    <div>
                      <small>Comfort</small>

                      <strong>{cabDetails.ac}</strong>
                    </div>
                  </div>

                  <div className="sb-rider-spec-card">
                    <MdCalendarMonth />

                    <div>
                      <small>Model</small>

                      <strong>{cabDetails.year}</strong>
                    </div>
                  </div>
                </div>

                <div className="sb-rider-driver-profile">
                  <div className="sb-rider-driver-avatar">
                    <MdPerson />
                  </div>

                  <div className="sb-rider-driver-info">
                    {!driverDetails ? (
                      <>
                        <div className="sb-rider-driver-name">
                          <h4>Driver assigned after booking</h4>
                        </div>
                        <p className="sb-rider-driver-note">
                          Driver name, contact and live trip details will be received from the cab partner after confirmation.
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="sb-rider-driver-name">
                          <h4>{driverDetails.name}</h4>

                          <span>
                            <MdCheckCircle />
                            Verified Driver
                          </span>
                        </div>

                        <div className="sb-rider-driver-meta">
                          <span>
                            <MdStar />

                            {driverDetails.rating}
                          </span>

                          <span>
                            <MdAccessTime />

                            {driverDetails.experience}
                          </span>

                          <span>
                            <MdLanguage />

                            {driverDetails.languages}
                          </span>
                        </div>

                        <p className="sb-rider-driver-note">
                          Driver details will be shared approximately 30 minutes
                          before pickup.
                        </p>
                      </>
                    )}
                  </div>

                  <button type="button" className="sb-rider-contact-btn" disabled={!driverDetails}>
                    <MdPhone />
                    Contact
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Step Indicator Header */}
          <div className="sb-rider-step-header" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", marginBottom: "16px", fontSize: "14px", fontWeight: "600", color: "#1e293b" }}>
            <span>Step 2: Contact Details</span>
            <div style={{ width: "120px", height: "4px", background: "#2563eb", borderRadius: "2px" }}></div>
          </div>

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
                <label htmlFor="rider-name">
                  Traveller Name <span className="sb-rider-required" style={{ color: "#dc2626" }}>*</span>
                </label>

                <div className="sb-rider-icon-input-wrapper">
                  <MdPerson className="sb-rider-input-left-icon" />
                  <input
                    id="rider-name"
                    type="text"
                    value={currentRider.name || ""}
                    onChange={(event) => update("name", event.target.value)}
                    placeholder="Enter full name"
                    required
                  />
                </div>
              </div>

              {/* Mobile */}
              <div className="sb-rider-field-block">
                <label htmlFor="rider-phone">
                  Mobile Number <span className="sb-rider-required" style={{ color: "#dc2626" }}>*</span>
                </label>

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
                    onChange={(event) => update("phone", event.target.value)}
                    placeholder="9876543210"
                    required
                    style={{ flex: 1, padding: "10px 14px", border: "none", outline: "none", fontSize: "14px", background: "transparent" }}
                  />
                  {currentRider.phone && currentRider.phone.length === 10 && (
                    <MdCheckCircle style={{ color: "#2563eb", fontSize: "18px", marginRight: "12px" }} />
                  )}
                </div>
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

          <section className="sb-rider-info-grid">
            <article className="sb-card sb-rider-list-card">
              <div className="sb-rider-section-heading">
                <h2>Inclusions</h2>

                <p>Included in your booking</p>
              </div>

              <ul className="sb-rider-feature-list">
                {inclusions.map((item) => (
                  <li key={item}>
                    <span className="sb-rider-feature-icon sb-rider-feature-icon--success">
                      <MdCheckCircle />
                    </span>

                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="sb-card sb-rider-list-card">
              <div className="sb-rider-section-heading">
                <h2>Exclusions</h2>

                <p>Not included in booking</p>
              </div>

              <ul className="sb-rider-feature-list">
                {exclusions.map((item) => (
                  <li key={item}>
                    <span className="sb-rider-feature-icon sb-rider-feature-icon--danger">
                      ✕
                    </span>

                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </section>

          {/* ============================
      IMPORTANT INFORMATION
============================= */}

          <section className="sb-card sb-rider-important-card">
            <div className="sb-rider-section-heading">
              <h2>Important Information</h2>

              <p>Please read before confirming your ride.</p>
            </div>

            <div className="sb-rider-important-grid">
              {importantInformation.map((item) => (
                <article key={item.title} className="sb-rider-important-item">
                  <div className="sb-rider-important-icon">{item.icon}</div>

                  <div>
                    <h4>{item.title}</h4>

                    <p>{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* ===========================
      CANCELLATION POLICY
=========================== */}

          <section className="sb-card sb-rider-cancel-card">
            <div className="sb-rider-section-heading">
              <h2>Cancellation Policy</h2>

              <p>Cancellation charges based on pickup time.</p>
            </div>

            <div className="sb-rider-cancel-timeline">
              {cancellationPolicy.map((item) => (
                <div
                  key={item.time}
                  className={`sb-rider-cancel-item ${item.type}`}
                >
                  <div className="sb-rider-cancel-dot"></div>

                  <div className="sb-rider-cancel-content">
                    <h4>{item.time}</h4>

                    <span>{item.charge}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom Trust Section */}
          <section
            className="sb-trust-container"
            aria-label="Trust and reliability features"
          >
            <div className="sb-trust-item">
              <div className="sb-trust-icon-outer">
                <MdVerified className="sb-trust-icon" />
              </div>
              <div className="sb-trust-meta">
                <h6>100% Safe Rides</h6>
                <p>Verified partners & drivers</p>
              </div>
            </div>

            <div className="sb-trust-item">
              <div className="sb-trust-icon-outer">
                <MdCurrencyRupee className="sb-trust-icon" />
              </div>
              <div className="sb-trust-meta">
                <h6>Transparent Pricing</h6>
                <p>No hidden charges</p>
              </div>
            </div>

            <div className="sb-trust-item">
              <div className="sb-trust-icon-outer">
                <MdLocationOn className="sb-trust-icon" />
              </div>
              <div className="sb-trust-meta">
                <h6>Real-time Tracking</h6>
                <p>Know your driver location</p>
              </div>
            </div>

            <div className="sb-trust-item">
              <div className="sb-trust-icon-outer">
                <MdSupportAgent className="sb-trust-icon" />
              </div>
              <div className="sb-trust-meta">
                <h6>24x7 Customer Support</h6>
                <p>We're here to help</p>
              </div>
            </div>
          </section>

          {/* ===========================
        CUSTOMER REVIEWS
=========================== */}

          <section className="sb-card sb-rider-review-card">
            <div className="sb-rider-review-header">
              <div>
                <h2>Customer Reviews</h2>

                <p>Based on {totalReviewCount.toLocaleString()} verified bookings</p>
              </div>

              <div className="sb-rider-overall-rating">
                <h1>{Number(averageRating).toFixed(1)}</h1>

                <span>{"★".repeat(Math.min(5, Math.max(1, Math.round(Number(averageRating)))))}</span>
              </div>
            </div>

            <div className="sb-rider-rating-grid">
              <div className="sb-rider-rating-bars">
                {ratingBreakdown.map((item) => (
                  <div key={item.label} className="sb-rider-rating-row">
                    <span>{item.label}</span>

                    <div className="sb-rider-progress">
                      <div
                        className="sb-rider-progress-fill"
                        style={{ width: `${item.value}%` }}
                      />
                    </div>

                    <strong>{item.value}%</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="sb-rider-review-grid">
              {reviews.map((review) => (
                <article key={review.id} className="sb-rider-review-item">
                  <div className="sb-rider-review-top">
                    <div className="sb-rider-avatar">
                      {review.name.charAt(0)}
                    </div>

                    <div>
                      <h4>{review.name}</h4>

                      <small>
                        {review.date} • {review.trip}
                      </small>
                    </div>

                    <span className="sb-rider-review-badge">
                      Verified Booking
                    </span>
                  </div>

                  <div className="sb-rider-review-stars">
                    {"★".repeat(Math.min(5, Math.max(1, Math.round(review.rating || 5))))}

                    {"☆".repeat(5 - Math.min(5, Math.max(1, Math.round(review.rating || 5))))}
                  </div>

                  <p className="sb-rider-review-text">{review.text}</p>

                  <div className="sb-rider-review-actions">
                    <button type="button" className="sb-rider-helpful-btn">
                      👍 Helpful
                    </button>

                    <button type="button" className="sb-rider-readmore-btn">
                      Read More
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </BookingLayout>
      </main>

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
              Contact Details Incomplete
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
              OK, Fill Details
            </button>
          </div>
        </div>
      )}
    </>
  );
}
