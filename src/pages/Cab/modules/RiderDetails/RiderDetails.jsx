import { useState, useRef, useEffect } from "react";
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
import Sedan from "../../../../assets/images/logo/sedan.png";
import BookingLayout from "./BookingLayout";
import "./RiderDetails.css";

export default function RiderDetails({ cabBooking, rider, setRider }) {
  const [isGenderOpen, setIsGenderOpen] = useState(false);
  const [showFareBreakup, setShowFareBreakup] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const genderOptions = ["Male", "Female", "Other"];
  const navigate = useNavigate();
  const currentRider = rider || defaultRider;
  const cab = cabBooking?.cab;
  const tripTypes = [
    {
      id: 1,
      title: "One Way",
      icon: <MdDirectionsCar />,
      active: true,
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

  const driverDetails = {
    name: "Rahul Sharma",
    rating: 4.9,
    experience: "8 Years",
    languages: "Hindi, English",
    verified: true,
    phone: "+91 98XXXXXX52",
  };

  const inclusions = [
    "Driver Allowance",
    "Fuel Charges",
    "Toll Tax",
    "State Tax",
    "Parking Charges",
    "GST Included",
    "Night Charges",
  ];

  const exclusions = [
    "Extra Waiting Charges",
    "Additional Stops",
    "Personal Expenses",
    "Food & Beverages",
    "Entry Tickets",
    "Extra KM Charges",
  ];

  const importantInformation = [
    {
      title: "Pickup Details",
      icon: <MdLocationOn />,
      description:
        "Driver will arrive 15 minutes before pickup. Please keep your phone reachable.",
    },
    {
      title: "Cab Usage",
      icon: <MdDirectionsCar />,
      description:
        "Package includes fixed kilometers and duration. Extra usage will be charged separately.",
    },
    {
      title: "Luggage Policy",
      icon: <MdLuggage />,
      description:
        "Maximum 2 medium bags for Sedan. Extra luggage may require a larger vehicle.",
    },
    {
      title: "Safety",
      icon: <MdVerified />,
      description:
        "All partner drivers are KYC verified with GPS-enabled trips and emergency support.",
    },
    {
      title: "Extra Charges",
      icon: <MdCurrencyRupee />,
      description:
        "Additional waiting time, toll updates or extra kilometers will be payable directly.",
    },
  ];

  const cabDetails = {
    image: Sedan,
    name: "Maruti Dzire",
    type: "Sedan",
    fuel: "Petrol",
    transmission: "Manual",
    seats: 4,
    luggage: "2 Bags",
    ac: "Air Conditioned",
    year: "2023",
  };

  const fareSummary = {
    baseFare: 1499,
    taxes: 185,
    tollParking: 120,
    driverAllowance: 250,
    discount: 150,
  };

  const availableCoupon = {
    code: "CAB150",
    discount: 150,
  };

  const grandTotal =
    fareSummary.baseFare +
    fareSummary.taxes +
    fareSummary.tollParking +
    fareSummary.driverAllowance -
    fareSummary.discount;

  const cancellationPolicy = [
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

  const ratingBreakdown = [
    { label: "Cleanliness", value: 96 },
    { label: "Driver Behaviour", value: 98 },
    { label: "Cab Condition", value: 94 },
    { label: "Punctuality", value: 97 },
    { label: "Comfort", value: 95 },
  ];

  const reviews = [
    {
      id: 1,
      name: "Amit Sharma",
      rating: 5,
      date: "12 Jul 2026",
      trip: "Airport Transfer",
      text: "Very professional driver. Cab was clean, arrived before time and the ride was smooth. Highly recommended.",
    },
    {
      id: 2,
      name: "Neha Verma",
      rating: 5,
      date: "09 Jul 2026",
      trip: "Outstation",
      text: "Excellent service. Driver was polite and knew the route very well. Overall a pleasant journey.",
    },
    {
      id: 3,
      name: "Rahul Gupta",
      rating: 4,
      date: "06 Jul 2026",
      trip: "One Way",
      text: "Booking process was simple. Vehicle was neat and pickup was exactly on time.",
    },
    {
      id: 4,
      name: "Sneha Kapoor",
      rating: 5,
      date: "03 Jul 2026",
      trip: "Local Rental",
      text: "Very comfortable ride. Driver was friendly and maintained excellent driving discipline.",
    },
    {
      id: 5,
      name: "Karan Mehta",
      rating: 5,
      date: "29 Jun 2026",
      trip: "Round Trip",
      text: "Fantastic experience from booking till drop-off. Definitely booking again.",
    },
  ];

  const update = (key, value) =>
    setRider?.((current) => ({ ...current, [key]: value }));

  const addInstructionTag = (text) => {
    const existing = currentRider.instructions || "";
    const combined = existing ? `${existing.trim()}, ${text}` : text;
    update("instructions", combined);
  };

  const handleApplyCoupon = () => {
    if (couponCode.trim().toUpperCase() === availableCoupon.code) {
      setAppliedCoupon(availableCoupon);
    } else {
      setAppliedCoupon(null);
    }
  };

  const payableAmount = grandTotal - (appliedCoupon?.discount || 0);

  const handleProceedToPayment = () => {
    navigate("/cab/payment");
  };

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsGenderOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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

      <section className="sb-rider-fare-summary">
        <div className="sb-rider-sidebar-title">
          <h4>Fare Summary</h4>

          <button
            type="button"
            className="sb-rider-fare-toggle"
            onClick={() => setShowFareBreakup((prev) => !prev)}
          >
            {showFareBreakup ? "Hide Details" : "View Details"}
          </button>
        </div>

        <div className="sb-rider-total-row">
          <span>Total Fare</span>

          <strong>{money(grandTotal)}</strong>
        </div>

        {showFareBreakup && (
          <div className="sb-rider-fare-breakup">
            <div className="sb-rider-fare-row">
              <span>Base Fare</span>

              <span>{money(fareSummary.baseFare)}</span>
            </div>

            <div className="sb-rider-fare-row">
              <span>Taxes & Fees</span>

              <span>{money(fareSummary.taxes)}</span>
            </div>

            <div className="sb-rider-fare-row">
              <span>Toll & Parking</span>

              <span>{money(fareSummary.tollParking)}</span>
            </div>

            <div className="sb-rider-fare-row">
              <span>Driver Allowance</span>

              <span>{money(fareSummary.driverAllowance)}</span>
            </div>

            <div className="sb-rider-fare-row sb-rider-discount-row">
              <span>Discount</span>

              <span>-{money(fareSummary.discount)}</span>
            </div>

            <hr className="sb-summary-separator" />

            <div className="sb-rider-grand-total">
              <span>Grand Total</span>

              <strong>{money(grandTotal)}</strong>
            </div>
          </div>
        )}
      </section>

      <hr className="sb-summary-separator" />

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
              Try <strong>CAB150</strong> to save ₹150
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

      <hr className="sb-summary-separator" />

      <section className="sb-rider-payment-card">
        <div className="sb-rider-payment-security">
          <MdSecurity />

          <div>
            <h5>Secure Payment</h5>

            <p>100% encrypted payment gateway</p>
          </div>
        </div>

        <div className="sb-rider-payment-total">
          <span>Amount Payable</span>

          <strong>{money(payableAmount)}</strong>
        </div>

        <button
          type="button"
          className="sb-rider-payment-btn"
          onClick={handleProceedToPayment}
        >
          Continue to Payment
          <MdArrowForward />
        </button>
      </section>

      <div className="sb-summary-row sb-rider-summary-row">
        <span className="sb-row-label">Fare</span>
        <span className="sb-row-value sb-rider-fare-value">
          {money(cab?.fare || 1199)}
        </span>
      </div>

      <div className="sb-summary-row sb-rider-summary-row">
        <span className="sb-row-label">Estimated arrival</span>
        <span className="sb-row-value">{cab?.eta || "9 min"}</span>
      </div>

      <hr className="sb-summary-separator" />

      <div className="sb-rider-route-timeline" aria-label="Route breakdown">
        <div className="sb-rider-timeline-item">
          <div className="sb-rider-node sb-rider-node-start"></div>
          <div className="sb-rider-timeline-text">
            <h6>New Delhi (DEL)</h6>
            <p>Indira Gandhi International Airport</p>
          </div>
        </div>
        <div className="sb-rider-timeline-connector"></div>
        <div className="sb-rider-timeline-item">
          <div className="sb-rider-node sb-rider-node-end">
            <MdLocationOn className="sb-rider-node-marker" />
          </div>
          <div className="sb-rider-timeline-text">
            <h6>Gurugram (GUR)</h6>
            <p>Cyber City, Gurugram, Haryana</p>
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
                  className={`sb-rider-trip-card ${
                    trip.active ? "active" : ""
                  }`}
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
                  </div>

                  <button type="button" className="sb-rider-contact-btn">
                    <MdPhone />
                    Contact
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Contact Details Form Card */}
          <section
            className="sb-card sb-rider-card"
            aria-labelledby="form-heading"
          >
            <div className="sb-rider-card-header">
              <div className="sb-title-icon-container">
                <MdPerson className="sb-title-icon" />
              </div>
              <div>
                <h2 id="form-heading" className="sb-card-title">
                  Contact details
                </h2>
                <p className="sb-card-subtitle">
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
                  Traveller Name <span className="sb-rider-required">*</span>
                </label>

                <input
                  id="rider-name"
                  type="text"
                  value={currentRider.name}
                  onChange={(event) => update("name", event.target.value)}
                  placeholder="Enter full name"
                  required
                />
              </div>

              {/* Mobile */}
              <div className="sb-rider-field-block">
                <label htmlFor="rider-phone">
                  Mobile Number <span className="sb-rider-required">*</span>
                </label>

                <div className="sb-rider-prefix-wrapper">
                  <span className="sb-rider-phone-prefix">+91</span>

                  <input
                    id="rider-phone"
                    type="tel"
                    maxLength={10}
                    value={currentRider.phone}
                    onChange={(event) => update("phone", event.target.value)}
                    placeholder="9876543210"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="sb-rider-field-block">
                <label htmlFor="rider-email">
                  Email
                  <span className="sb-rider-optional-text"> (Optional)</span>
                </label>

                <div className="sb-rider-icon-wrapper">
                  <MdEmail className="sb-rider-field-icon" />

                  <input
                    id="rider-email"
                    type="email"
                    value={currentRider.email}
                    onChange={(event) => update("email", event.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              {/* Gender */}
              <div className="sb-rider-field-block">
                <label>
                  Gender <span className="sb-rider-required">*</span>
                </label>

                <div className="sb-rider-dropdown" ref={dropdownRef}>
                  <button
                    type="button"
                    className={`sb-rider-dropdown-btn ${
                      isGenderOpen ? "active" : ""
                    }`}
                    onClick={() => setIsGenderOpen((prev) => !prev)}
                  >
                    <span>{currentRider.gender || "Select Gender"}</span>

                    <FaChevronDown
                      className={`sb-rider-dropdown-arrow ${
                        isGenderOpen ? "rotate" : ""
                      }`}
                    />
                  </button>

                  {isGenderOpen && (
                    <ul className="sb-rider-dropdown-menu">
                      {genderOptions.map((gender) => (
                        <li
                          key={gender}
                          className={`sb-rider-dropdown-item ${
                            currentRider.gender === gender ? "selected" : ""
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
                  <span className="sb-rider-required">*</span>
                </label>

                <input
                  id="pickup-location"
                  type="text"
                  value={currentRider.pickupLocation}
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
                  value={currentRider.instructions}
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

            <div className="sb-rider-form-actions">
              <button
                className="sb-continue-btn sb-rider-continue-btn"
                onClick={() => navigate("/cab/review")}
              >
                <span>Continue to Review</span>
                <MdArrowForward className="sb-rider-btn-arrow" />
              </button>
              <div className="sb-rider-secure-info">
                <MdLockOutline className="sb-rider-secure-icon" />
                <span>Your information is safe with us</span>
              </div>
            </div>
          </section>

          {/* ============================
    INCLUSIONS & EXCLUSIONS
============================= */}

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

                <p>Based on 1,284 verified bookings</p>
              </div>

              <div className="sb-rider-overall-rating">
                <h1>4.8</h1>

                <span>★★★★★</span>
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
                    {"★".repeat(review.rating)}

                    {"☆".repeat(5 - review.rating)}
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
    </>
  );
}
