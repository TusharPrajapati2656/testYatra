import { useState, useCallback } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { dateLabel, HOTEL_STEPS, money } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import "./HotelGuestDetails.css";

// 1. Available Offer Coupons Data Model
const DEMO_COUPONS = [
  {
    code: "WELCOMETRIP",
    amountText: "₹ 3,055 off",
    discount: 2034,
    description: "Congratulations! Discount of INR2034 Applied",
    iconType: "badge", // blue star badge
  },
  {
    code: "YATRASMARTDEAL",
    amountText: "₹ 1,531 off",
    discount: 1531,
    description: "Great Discounts for You. Get INR1531 Off",
    iconType: "badge",
  },
  {
    code: "YATRAUPIDEAL",
    amountText: "₹ 1,726 off",
    discount: 1726,
    description: "Pay via UPI and Get INR 1726 Discount",
    iconType: "badge",
  },
  {
    code: "YATRAHSBCEMI",
    amountText: "₹ 5,074 off",
    discount: 5074,
    description: "HSBC Bank Credit Card NoCostEMI Offer - Get INR 5074 Off",
    iconType: "bank", // red bank logo icon
  },
];

const AMENITY_ICON_MAP = [
  [/breakfast/i, "bi-cup-hot-fill"],
  [/wi-?fi/i, "bi-wifi"],
  [/airport|transfer|shuttle/i, "bi-airplane-fill"],
  [/parking/i, "bi-p-circle-fill"],
  [/pool/i, "bi-water"],
  [/gym|fitness/i, "bi-heart-pulse-fill"],
  [/spa/i, "bi-flower1"],
  [/room service/i, "bi-bell-fill"],
  [/concierge/i, "bi-person-badge-fill"],
];

const amenityIcon = (label) => {
  const match = AMENITY_ICON_MAP.find(([pattern]) => pattern.test(label));
  return match ? match[1] : "bi-check2-circle";
};

const COUNTRY_CODES = [
  { value: "+91", label: "+91 IND" },
  { value: "+1", label: "+1 USA" },
  { value: "+44", label: "+44 UK" },
  { value: "+971", label: "+971 UAE" },
  { value: "+977", label: "+977 NEP" },
  { value: "+65", label: "+65 SGP" },
  { value: "+61", label: "+61 AUS" },
];

const PAYMENT_METHODS = [
  {
    id: "upi",
    label: "UPI",
    desc: "GPay, PhonePe, Paytm & more",
    icon: "bi-phone-fill",
  },
  {
    id: "card",
    label: "Credit / Debit Card",
    desc: "Visa, Mastercard, RuPay, Amex",
    icon: "bi-credit-card-2-front-fill",
  },
  {
    id: "netbanking",
    label: "Net Banking",
    desc: "All major Indian banks",
    icon: "bi-bank2",
  },
  {
    id: "wallet",
    label: "Wallets",
    desc: "Amazon Pay, Mobikwik, Freecharge",
    icon: "bi-wallet2",
  },
];

const EMPTY_GUEST = {
  title: "",
  first: "",
  last: "",
  email: "",
  phone: "",
  countryCode: "+91",
};

const emptyGst = () => ({
  enabled: false,
  companyName: "",
  gstin: "",
  companyAddress: "",
});

export default function HotelGuestDetails({
  search,
  booking,
  guest,
  setGuest,
  contact,
  setContact,
  promo,
  setPromo,
}) {
  const navigate = useNavigate();

  const [bookingFor, setBookingFor] = useState("self");
  const [touched, setTouched] = useState({});
  const [additionalGuests, setAdditionalGuests] = useState([]);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [modalGuest, setModalGuest] = useState({ ...EMPTY_GUEST });
  const [modalTouched, setModalTouched] = useState({});
  const [gst, setGst] = useState(emptyGst());
  const [specialRequest, setSpecialRequest] = useState("");
  const [insuranceSelected, setInsuranceSelected] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [priceExpanded, setPriceExpanded] = useState(true);
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  if (!booking?.hotel) {
    return <Navigate to="/hotels" replace />;
  }

  const hotel = booking.hotel;
  const room = booking.room || {};
  const nights = booking.nights || 1;
  const searchData = booking.searchDetails || search || {};
  const adults = Number(searchData.adults || search?.adults || 2);
  const roomsCount = Number(searchData.rooms || search?.rooms || 1);
  const children = Number(searchData.children || search?.children || 0);

  const baseRoomPrice = room.price || hotel.price || 0;
  const roomTotal = baseRoomPrice * nights * roomsCount;
  const taxRate = 0.12;
  const taxes = Math.round(roomTotal * taxRate);
  const insuranceFee = insuranceSelected ? Math.round(199 * nights) : 0;
  const couponDiscount = appliedCoupon?.discount || 0;
  const grandTotal = Math.max(
    0,
    roomTotal + taxes + insuranceFee - couponDiscount,
  );

  const handleBlur = useCallback((key) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
  }, []);

  const isGuestInvalid = (key, value) =>
    touched[`guest-${key}`] && (!value || !String(value).trim());

  const isContactInvalid = (key, value) => {
    if (!touched[`contact-${key}`]) return false;
    if (key === "email") return !/\S+@\S+\.\S+/.test(value || "");
    if (key === "phone") return (value || "").length < 10;
    return false;
  };

  const isGuestValid = (key, value) => Boolean(value && String(value).trim());
  const isContactValid = (key, value) => {
    if (key === "email") return /\S+@\S+\.\S+/.test(value || "");
    if (key === "phone") return (value || "").length >= 10;
    return false;
  };

  const formValid =
    guest?.title &&
    guest?.first?.trim() &&
    guest?.last?.trim() &&
    /\S+@\S+\.\S+/.test(contact?.email || "") &&
    (contact?.phone || "").length >= 10 &&
    paymentMethod;

  const handleApplyCouponCode = (couponObj) => {
    setAppliedCoupon({
      code: couponObj.code,
      discount: couponObj.discount,
      label: couponObj.amountText,
    });
    setPromo?.(true);
    setCouponError("");
    setCouponInput(couponObj.code);
  };

  const handleManualApply = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError("Enter a coupon code");
      return;
    }
    const matched = DEMO_COUPONS.find((c) => c.code === code);
    if (matched) {
      handleApplyCouponCode(matched);
    } else {
      // Standard fallback or custom discount
      setAppliedCoupon({ code, discount: 500, label: "₹500 off" });
      setPromo?.(true);
      setCouponError("");
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setPromo?.(false);
    setCouponInput("");
    setCouponError("");
  };

  const markAllTouched = () => {
    setTouched({
      "guest-title": true,
      "guest-first": true,
      "guest-last": true,
      "contact-phone": true,
      "contact-email": true,
    });
  };

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError("Enter a coupon code");
      return;
    }
    const coupons = {
      HOTEL500: { code: "HOTEL500", discount: 500, label: "₹500 off" },
      STAY10: {
        code: "STAY10",
        discount: Math.round(roomTotal * 0.1),
        label: "10% off room rate",
      },
      WELCOMETRIP: { code: "WELCOMETRIP", discount: 200, label: "₹200 off" },
    };
    const found = coupons[code];
    if (found) {
      setAppliedCoupon(found);
      setPromo?.(true);
      setCouponError("");
      setCouponInput("");
    } else {
      setCouponError("Invalid or expired coupon");
      setAppliedCoupon(null);
    }
  };

  const openGuestModal = () => {
    setModalGuest({ ...EMPTY_GUEST });
    setModalTouched({});
    setShowGuestModal(true);
  };

  const closeGuestModal = () => {
    setShowGuestModal(false);
    setModalGuest({ ...EMPTY_GUEST });
    setModalTouched({});
  };

  const isModalFieldInvalid = (key, value) =>
    modalTouched[key] && (!value || !String(value).trim());

  const saveAdditionalGuest = () => {
    const required = ["title", "first", "last"];
    const nextTouched = {};
    let valid = true;
    required.forEach((k) => {
      if (!modalGuest[k]?.trim()) {
        nextTouched[k] = true;
        valid = false;
      }
    });
    setModalTouched(nextTouched);
    if (!valid) return;

    setAdditionalGuests((prev) => [
      ...prev,
      { ...modalGuest, id: `g-${Date.now()}` },
    ]);
    closeGuestModal();
  };

  const removeAdditionalGuest = (id) => {
    setAdditionalGuests((prev) => prev.filter((g) => g.id !== id));
  };

  const continueToPayment = () => {
    if (!formValid) {
      markAllTouched();
      return;
    }

    const payload = {
      bookingFor,
      primaryGuest: { ...guest },
      contact: { ...contact },
      additionalGuests,
      gst: gst.enabled ? gst : null,
      specialRequest: specialRequest.trim() || null,
      insurance: insuranceSelected
        ? { selected: true, fee: insuranceFee, perNight: 199 }
        : null,
      paymentMethod,
      pricing: {
        roomTotal,
        taxes,
        insuranceFee,
        couponDiscount,
        grandTotal,
        nights,
        rooms: roomsCount,
      },
      appliedCoupon,
    };

    sessionStorage.setItem("hotel_guest_checkout", JSON.stringify(payload));
    navigate("/hotel-review");
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    try {
      return (
        dateLabel?.(iso) ||
        new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      );
    } catch {
      return iso;
    }
  };

  const checkInLabel = formatDate(searchData.checkIn || search?.checkIn);
  const checkOutLabel = formatDate(searchData.checkOut || search?.checkOut);
  const displayedAmenities = (hotel.amenities || []).slice(0, 6);

  return (
    <div className="sb-app-bg hgd-page">
      <Header />
      <main className="hgd-layout">
        <div className="hgd-main">
          {/* 1. BOOKING DETAIL */}
          <section className="hgd-card hgd-booking-detail">
            <div className="hgd-card-head">
              <div className="hgd-card-head-icon">
                <i className="bi bi-building-fill-check" />
              </div>
              <div>
                <h2>Booking Details</h2>
                <p>Review your stay before confirming guest information</p>
              </div>
            </div>

            <div className="hgd-hotel-block">
              <div className="hgd-hotel-img-wrap">
                <img
                  src={
                    hotel.images?.[0] ||
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80"
                  }
                  alt={hotel.name}
                  className="hgd-hotel-img"
                />
                {hotel.stars > 0 && (
                  <span className="hgd-star-badge">
                    {Array.from({ length: Math.min(hotel.stars, 5) }).map(
                      (_, i) => (
                        <i key={i} className="bi bi-star-fill" />
                      ),
                    )}
                  </span>
                )}
              </div>

              <div className="hgd-hotel-meta">
                <h3 className="hgd-hotel-name">{hotel.name}</h3>
                <p className="hgd-hotel-address">
                  <i className="bi bi-geo-alt-fill" />
                  {hotel.address || `${hotel.area || ""}, ${hotel.city || ""}`}
                </p>
                <div className="hgd-rating-row">
                  <span className="hgd-rating-pill">
                    <i className="bi bi-star-fill" /> {hotel.rating || "4.5"}
                  </span>
                  <span className="hgd-review-count">
                    {hotel.reviewCount || 0} reviews
                  </span>
                </div>
              </div>
            </div>

            <div className="hgd-stay-grid">
              <div className="hgd-stay-item">
                <span className="hgd-stay-label">
                  <i className="bi bi-calendar-check" /> Check-in
                </span>
                <strong>{checkInLabel}</strong>
                <small>From 2:00 PM</small>
              </div>
              <div className="hgd-stay-divider" />
              <div className="hgd-stay-item">
                <span className="hgd-stay-label">
                  <i className="bi bi-calendar-x" /> Check-out
                </span>
                <strong>{checkOutLabel}</strong>
                <small>Until 11:00 AM</small>
              </div>
              <div className="hgd-stay-divider" />
              <div className="hgd-stay-item">
                <span className="hgd-stay-label">
                  <i className="bi bi-moon-stars" /> Duration
                </span>
                <strong>
                  {nights} night{nights > 1 ? "s" : ""}
                </strong>
                <small>
                  {roomsCount} room{roomsCount > 1 ? "s" : ""}
                </small>
              </div>
            </div>

            <div className="hgd-room-row">
              <div className="hgd-room-info">
                <span className="hgd-room-tag">Selected Room</span>
                <h4>{room.name || hotel.room || "Standard Room"}</h4>
                <p>
                  {room.bedType && <span>{room.bedType}</span>}
                  {room.mealType && (
                    <>
                      <span className="hgd-dot">·</span>
                      <span>{room.mealType}</span>
                    </>
                  )}
                  {room.size && (
                    <>
                      <span className="hgd-dot">·</span>
                      <span>{room.size}</span>
                    </>
                  )}
                </p>
              </div>
              <div className="hgd-occupancy">
                <i className="bi bi-people-fill" />
                <span>
                  {adults} Adult{adults > 1 ? "s" : ""}
                  {children > 0 ? `, ${children} Child` : ""}
                </span>
              </div>
            </div>

            {displayedAmenities.length > 0 && (
              <div className="hgd-services">
                <h5>Services & Amenities</h5>
                <div className="hgd-amenity-chips">
                  {displayedAmenities.map((item) => (
                    <span key={item} className="hgd-amenity-chip">
                      <i className={`bi ${amenityIcon(item)}`} />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 2. IMPORTANT INFORMATION */}
          <section className="hgd-card hgd-info-card">
            <div className="hgd-card-head">
              <div className="hgd-card-head-icon hgd-icon-amber">
                <i className="bi bi-info-circle-fill" />
              </div>
              <div>
                <h2>Important Information</h2>
                <p>Please read before proceeding</p>
              </div>
            </div>
            <ul className="hgd-info-list">
              <li>
                <i className="bi bi-person-vcard" />
                Primary guest must present a valid government photo ID at
                check-in (Aadhaar, Passport, Driving Licence or Voter ID).
              </li>
              <li>
                <i className="bi bi-clock-history" />
                Standard check-in is 2:00 PM and check-out is 11:00 AM. Early
                check-in / late check-out is subject to availability.
              </li>
              <li>
                <i className="bi bi-shield-exclamation" />
                Couples are welcome. Unmarried couples must carry valid photo
                ID. PAN Card is not accepted as ID proof.
              </li>
              <li>
                <i className="bi bi-cash-coin" />
                Extra charges for room service, laundry, minibar or additional
                guests may apply and are payable at the property.
              </li>
            </ul>
          </section>

          {/* 3. WELCOME OFFER */}
          <section className="hgd-card hgd-welcome-offer">
            <div className="hgd-welcome-inner">
              <div className="hgd-welcome-icon">
                <i className="bi bi-gift-fill" />
              </div>
              <div className="hgd-welcome-content">
                <span className="hgd-offer-badge">Welcome Offer</span>
                <h3>Unlock exclusive benefits on this booking</h3>
                <ul>
                  <li>
                    <i className="bi bi-check2" /> Complimentary welcome drink
                    on arrival
                  </li>
                  <li>
                    <i className="bi bi-check2" /> Free room upgrade (subject to
                    availability)
                  </li>
                  <li>
                    <i className="bi bi-check2" /> 10% off spa treatments during
                    stay
                  </li>
                </ul>
              </div>
              <div className="hgd-welcome-code">
                <span>Use code</span>
                <strong>WELCOMETRIP</strong>
              </div>
            </div>
          </section>

          {/* 4. GUEST DETAILS FORM */}
          <section className="hgd-card hgd-guest-form">
            <div className="hgd-card-head">
              <div className="hgd-card-head-icon">
                <i className="bi bi-person-badge-fill" />
              </div>
              <div>
                <h2>Guest Details</h2>
                <p>Name must match government ID used at check-in</p>
              </div>
            </div>

            <div className="hgd-booking-for">
              <span className="hgd-field-label">Who is this booking for?</span>
              <div className="hgd-radio-group">
                <label
                  className={`hgd-radio-card ${
                    bookingFor === "self" ? "is-active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="bookingFor"
                    value="self"
                    checked={bookingFor === "self"}
                    onChange={() => setBookingFor("self")}
                  />
                  <i className="bi bi-person-fill" />
                  <span>Myself</span>
                </label>
                <label
                  className={`hgd-radio-card ${
                    bookingFor === "other" ? "is-active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="bookingFor"
                    value="other"
                    checked={bookingFor === "other"}
                    onChange={() => setBookingFor("other")}
                  />
                  <i className="bi bi-people-fill" />
                  <span>Someone else</span>
                </label>
              </div>
            </div>

            <div className="hgd-form-grid hgd-guest-grid">
              <div
                className={`hgd-field ${
                  isGuestInvalid("title", guest?.title) ? "is-error" : ""
                }`}
              >
                <label>Title</label>
                <div className="hgd-input-wrap">
                  <select
                    value={guest?.title || ""}
                    onChange={(e) =>
                      setGuest({ ...guest, title: e.target.value })
                    }
                    onBlur={() => handleBlur("guest-title")}
                  >
                    <option value="">Select</option>
                    <option value="Mr">Mr</option>
                    <option value="Ms">Ms</option>
                    <option value="Mrs">Mrs</option>
                    <option value="Dr">Dr</option>
                  </select>
                  {isGuestValid("title", guest?.title) && (
                    <i className="bi bi-check-circle-fill hgd-valid-icon" />
                  )}
                </div>
                {isGuestInvalid("title", guest?.title) && (
                  <span className="hgd-error">Title is required</span>
                )}
              </div>

              <div
                className={`hgd-field ${
                  isGuestInvalid("first", guest?.first) ? "is-error" : ""
                }`}
              >
                <label>First Name</label>
                <div className="hgd-input-wrap">
                  <input
                    type="text"
                    value={guest?.first || ""}
                    onChange={(e) =>
                      setGuest({ ...guest, first: e.target.value })
                    }
                    onBlur={() => handleBlur("guest-first")}
                    placeholder="As on government ID"
                    autoComplete="given-name"
                  />
                  {isGuestValid("first", guest?.first) && (
                    <i className="bi bi-check-circle-fill hgd-valid-icon" />
                  )}
                </div>
                {isGuestInvalid("first", guest?.first) && (
                  <span className="hgd-error">First name is required</span>
                )}
              </div>

              <div
                className={`hgd-field ${
                  isGuestInvalid("last", guest?.last) ? "is-error" : ""
                }`}
              >
                <label>Last Name</label>
                <div className="hgd-input-wrap">
                  <input
                    type="text"
                    value={guest?.last || ""}
                    onChange={(e) =>
                      setGuest({ ...guest, last: e.target.value })
                    }
                    onBlur={() => handleBlur("guest-last")}
                    placeholder="As on government ID"
                    autoComplete="family-name"
                  />
                  {isGuestValid("last", guest?.last) && (
                    <i className="bi bi-check-circle-fill hgd-valid-icon" />
                  )}
                </div>
                {isGuestInvalid("last", guest?.last) && (
                  <span className="hgd-error">Last name is required</span>
                )}
              </div>
            </div>

            <div className="hgd-contact-section">
              <h4>Contact for booking updates</h4>
              <div className="hgd-form-grid hgd-contact-grid">
                <div
                  className={`hgd-field ${
                    isContactInvalid("phone", contact?.phone) ? "is-error" : ""
                  }`}
                >
                  <label>Mobile Number</label>
                  <div className="hgd-phone-row">
                    <select
                      value={contact?.countryCode || "+91"}
                      onChange={(e) =>
                        setContact({
                          ...contact,
                          countryCode: e.target.value,
                        })
                      }
                      className="hgd-country-code"
                      aria-label="Country code"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <div className="hgd-input-wrap hgd-input-grow">
                      <input
                        type="tel"
                        maxLength={10}
                        value={contact?.phone || ""}
                        onChange={(e) =>
                          setContact({
                            ...contact,
                            phone: e.target.value.replace(/\D/g, ""),
                          })
                        }
                        onBlur={() => handleBlur("contact-phone")}
                        placeholder="10-digit number"
                        inputMode="numeric"
                      />
                      {isContactValid("phone", contact?.phone) && (
                        <i className="bi bi-check-circle-fill hgd-valid-icon" />
                      )}
                    </div>
                  </div>
                  {isContactInvalid("phone", contact?.phone) && (
                    <span className="hgd-error">
                      Enter a valid 10-digit mobile number
                    </span>
                  )}
                </div>

                <div
                  className={`hgd-field ${
                    isContactInvalid("email", contact?.email) ? "is-error" : ""
                  }`}
                >
                  <label>Email Address</label>
                  <div className="hgd-input-wrap">
                    <input
                      type="email"
                      value={contact?.email || ""}
                      onChange={(e) =>
                        setContact({ ...contact, email: e.target.value })
                      }
                      onBlur={() => handleBlur("contact-email")}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                    {isContactValid("email", contact?.email) && (
                      <i className="bi bi-check-circle-fill hgd-valid-icon" />
                    )}
                  </div>
                  {isContactInvalid("email", contact?.email) && (
                    <span className="hgd-error">
                      Enter a valid email address
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="hgd-gst-section">
              <label className="hgd-checkbox-row">
                <input
                  type="checkbox"
                  checked={gst.enabled}
                  onChange={(e) =>
                    setGst((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                />
                <span>
                  I have a GST number <em>(optional — for business invoice)</em>
                </span>
              </label>

              {gst.enabled && (
                <div className="hgd-form-grid hgd-gst-grid">
                  <div className="hgd-field">
                    <label>Company Name</label>
                    <input
                      type="text"
                      value={gst.companyName}
                      onChange={(e) =>
                        setGst((prev) => ({
                          ...prev,
                          companyName: e.target.value,
                        }))
                      }
                      placeholder="Registered company name"
                    />
                  </div>
                  <div className="hgd-field">
                    <label>GSTIN</label>
                    <input
                      type="text"
                      value={gst.gstin}
                      onChange={(e) =>
                        setGst((prev) => ({
                          ...prev,
                          gstin: e.target.value.toUpperCase(),
                        }))
                      }
                      placeholder="22AAAAA0000A1Z5"
                      maxLength={15}
                    />
                  </div>
                  <div className="hgd-field hgd-field-full">
                    <label>Company Address</label>
                    <input
                      type="text"
                      value={gst.companyAddress}
                      onChange={(e) =>
                        setGst((prev) => ({
                          ...prev,
                          companyAddress: e.target.value,
                        }))
                      }
                      placeholder="Registered address for invoice"
                    />
                  </div>
                </div>
              )}
            </div>

            {additionalGuests.length > 0 && (
              <div className="hgd-extra-guests">
                <h4>Additional Guests</h4>
                <ul className="hgd-guest-list">
                  {additionalGuests.map((g) => (
                    <li key={g.id}>
                      <div>
                        <strong>
                          {g.title} {g.first} {g.last}
                        </strong>
                        {(g.email || g.phone) && (
                          <small>
                            {[g.email, g.phone && `${g.countryCode} ${g.phone}`]
                              .filter(Boolean)
                              .join(" · ")}
                          </small>
                        )}
                      </div>
                      <button
                        type="button"
                        className="hgd-remove-guest"
                        onClick={() => removeAdditionalGuest(g.id)}
                        aria-label="Remove guest"
                      >
                        <i className="bi bi-x-lg" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="button"
              className="hgd-add-guest-btn"
              onClick={openGuestModal}
            >
              <i className="bi bi-person-plus-fill" />
              Add another guest
            </button>

            <p className="hgd-privacy-note">
              <i className="bi bi-shield-lock-fill" />
              Your information is encrypted and used only for this reservation.
            </p>
          </section>

          {/* 5. SPECIAL REQUESTS */}
          <section className="hgd-card hgd-special-request">
            <div className="hgd-card-head">
              <div className="hgd-card-head-icon hgd-icon-purple">
                <i className="bi bi-chat-left-text-fill" />
              </div>
              <div>
                <h2>Special Requests</h2>
                <p>Optional — we will try our best to accommodate</p>
              </div>
            </div>
            <textarea
              className="hgd-textarea"
              rows={3}
              value={specialRequest}
              onChange={(e) => setSpecialRequest(e.target.value)}
              placeholder="e.g. High floor, early check-in, extra pillows, anniversary decoration..."
              maxLength={500}
            />
            <div className="hgd-char-count">{specialRequest.length}/500</div>
          </section>

          {/* 6. TRAVEL INSURANCE */}
          <section className="hgd-card hgd-insurance">
            <div className="hgd-card-head">
              <div className="hgd-card-head-icon hgd-icon-green">
                <i className="bi bi-shield-fill-check" />
              </div>
              <div>
                <h2>Secure your trip</h2>
                <p>Travel insurance for peace of mind</p>
              </div>
            </div>

            <label
              className={`hgd-insurance-card ${
                insuranceSelected ? "is-selected" : ""
              }`}
            >
              <div className="hgd-insurance-left">
                <input
                  type="checkbox"
                  checked={insuranceSelected}
                  onChange={(e) => setInsuranceSelected(e.target.checked)}
                />
                <div>
                  <strong>Trip Protection Plan</strong>
                  <p>
                    Cover for medical emergencies, trip cancellation, baggage
                    delay &amp; more. Covers all guests on this booking.
                  </p>
                  <ul className="hgd-insurance-perks">
                    <li>
                      <i className="bi bi-check2" /> Medical expenses up to ₹5
                      Lakh
                    </li>
                    <li>
                      <i className="bi bi-check2" /> Trip cancellation cover
                    </li>
                    <li>
                      <i className="bi bi-check2" /> Baggage loss / delay
                    </li>
                  </ul>
                </div>
              </div>
              <div className="hgd-insurance-price">
                <span className="hgd-ins-amount">{money(199 * nights)}</span>
                <small>
                  for {nights} night{nights > 1 ? "s" : ""}
                </small>
              </div>
            </label>
          </section>

          {/* 7. PAYMENT OPTIONS */}
          <section className="hgd-card hgd-payment">
            <div className="hgd-card-head">
              <div className="hgd-card-head-icon">
                <i className="bi bi-credit-card-fill" />
              </div>
              <div>
                <h2>Payment Options</h2>
                <p>Select your preferred payment method</p>
              </div>
            </div>

            <div className="hgd-payment-grid">
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.id}
                  className={`hgd-payment-option ${
                    paymentMethod === method.id ? "is-active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                  />
                  <i className={`bi ${method.icon}`} />
                  <div>
                    <strong>{method.label}</strong>
                    <small>{method.desc}</small>
                  </div>
                  <span className="hgd-radio-indicator" />
                </label>
              ))}
            </div>
          </section>

          <div className="hgd-cta-row">
            <button
              type="button"
              className="hgd-pay-btn"
              onClick={continueToPayment}
              disabled={!formValid}
            >
              <span>Proceed to Pay {money(grandTotal)}</span>
              <i className="bi bi-arrow-right-short" />
            </button>
            {!formValid && (
              <p className="hgd-form-hint">
                Complete guest &amp; contact details to continue
              </p>
            )}
            <p className="hgd-secure-hint">
              <i className="bi bi-lock-fill" /> You won&apos;t be charged until
              you confirm on the next step
            </p>
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <aside className="hgd-sidebar">
          <div className="hgd-price-card">
            <button
              type="button"
              className="hgd-price-toggle"
              onClick={() => setPriceExpanded((v) => !v)}
              aria-expanded={priceExpanded}
            >
              <span>
                <i className="bi bi-receipt" /> Price Summary
              </span>
              <i className={`bi bi-chevron-${priceExpanded ? "up" : "down"}`} />
            </button>

            {priceExpanded && (
              <div className="hgd-price-body">
                <div className="hgd-price-row">
                  <span>
                    Room ({roomsCount} × {nights} night
                    {nights > 1 ? "s" : ""})
                  </span>
                  <b>{money(roomTotal)}</b>
                </div>
                <div className="hgd-price-row">
                  <span>Taxes &amp; fees (12%)</span>
                  <b>{money(taxes)}</b>
                </div>
                {insuranceSelected && (
                  <div className="hgd-price-row">
                    <span>Trip Protection</span>
                    <b>{money(insuranceFee)}</b>
                  </div>
                )}
                {appliedCoupon && (
                  <div className="hgd-price-row hgd-discount-row">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <b>−{money(appliedCoupon.discount)}</b>
                  </div>
                )}
                <div className="hgd-price-divider" />
                <div className="hgd-price-row hgd-total-row">
                  <span>Total Amount</span>
                  <strong>{money(grandTotal)}</strong>
                </div>
                <p className="hgd-price-note">Inclusive of all taxes</p>
              </div>
            )}

            {!priceExpanded && (
              <div className="hgd-price-collapsed">
                <span>Total</span>
                <strong>{money(grandTotal)}</strong>
              </div>
            )}
          </div>

          <div className="hgd-coupon-card">
            <h4>
              <i className="bi bi-ticket-perforated-fill" /> Have a coupon?
            </h4>

            {/* Manual Coupon Input Box */}
            <div className="hgd-coupon-input-row">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value.toUpperCase());
                  setCouponError("");
                }}
                placeholder="Enter promo code"
                maxLength={20}
              />
              {appliedCoupon ? (
                <button
                  type="button"
                  className="hgd-btn-applied-clear"
                  onClick={removeCoupon}
                >
                  Clear
                </button>
              ) : (
                <button type="button" onClick={handleManualApply}>
                  Apply
                </button>
              )}
            </div>

            {couponError && <p className="hgd-coupon-error">{couponError}</p>}

            {/* Available Coupon Offer List */}
            <div className="hgd-coupon-list">
              {DEMO_COUPONS.map((coupon) => {
                const isApplied = appliedCoupon?.code === coupon.code;
                return (
                  <div
                    key={coupon.code}
                    className={`hgd-coupon-item ${isApplied ? "is-applied" : ""}`}
                  >
                    <div className="hgd-coupon-item-header">
                      <div className="hgd-coupon-code-wrap">
                        {coupon.iconType === "bank" ? (
                          <span className="hgd-coupon-icon hgd-icon-hsbc">
                            <i className="bi bi-bank" />
                          </span>
                        ) : (
                          <span className="hgd-coupon-icon hgd-icon-star">
                            <i className="bi bi-patch-check-fill" />
                          </span>
                        )}
                        <strong className="hgd-coupon-code">
                          {coupon.code}
                        </strong>
                      </div>

                      <span className="hgd-coupon-amount">
                        {coupon.amountText}
                      </span>
                    </div>

                    <div className="hgd-coupon-item-footer">
                      <p className="hgd-coupon-desc">{coupon.description}</p>
                      {isApplied ? (
                        <button
                          type="button"
                          className="hgd-coupon-action-btn hgd-btn-remove"
                          onClick={removeCoupon}
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="hgd-coupon-action-btn hgd-btn-apply"
                          onClick={() => handleApplyCouponCode(coupon)}
                        >
                          Apply
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="hgd-trust-mini">
            <div>
              <i className="bi bi-shield-lock-fill" />
              <span>Secure payment</span>
            </div>
            <div>
              <i className="bi bi-arrow-counterclockwise" />
              <span>Free cancellation*</span>
            </div>
            <div>
              <i className="bi bi-headset" />
              <span>24×7 support</span>
            </div>
          </div>
        </aside>
      </main>

      {/* ADD GUEST MODAL */}
      {showGuestModal && (
        <div
          className="hgd-modal-overlay"
          onClick={closeGuestModal}
          role="presentation"
        >
          <div
            className="hgd-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-guest-title"
          >
            <header className="hgd-modal-header">
              <h3 id="add-guest-title">Add Guest</h3>
              <button
                type="button"
                className="hgd-modal-close"
                onClick={closeGuestModal}
                aria-label="Close"
              >
                <i className="bi bi-x-lg" />
              </button>
            </header>
            <div className="hgd-modal-body">
              <div className="hgd-form-grid hgd-guest-grid">
                <div
                  className={`hgd-field ${
                    isModalFieldInvalid("title", modalGuest.title)
                      ? "is-error"
                      : ""
                  }`}
                >
                  <label>Title</label>
                  <select
                    value={modalGuest.title}
                    onChange={(e) =>
                      setModalGuest((p) => ({ ...p, title: e.target.value }))
                    }
                    onBlur={() =>
                      setModalTouched((p) => ({ ...p, title: true }))
                    }
                  >
                    <option value="">Select</option>
                    <option value="Mr">Mr</option>
                    <option value="Ms">Ms</option>
                    <option value="Mrs">Mrs</option>
                    <option value="Dr">Dr</option>
                  </select>
                  {isModalFieldInvalid("title", modalGuest.title) && (
                    <span className="hgd-error">Required</span>
                  )}
                </div>
                <div
                  className={`hgd-field ${
                    isModalFieldInvalid("first", modalGuest.first)
                      ? "is-error"
                      : ""
                  }`}
                >
                  <label>First Name</label>
                  <input
                    type="text"
                    value={modalGuest.first}
                    onChange={(e) =>
                      setModalGuest((p) => ({ ...p, first: e.target.value }))
                    }
                    onBlur={() =>
                      setModalTouched((p) => ({ ...p, first: true }))
                    }
                    placeholder="First name"
                  />
                  {isModalFieldInvalid("first", modalGuest.first) && (
                    <span className="hgd-error">Required</span>
                  )}
                </div>
                <div
                  className={`hgd-field ${
                    isModalFieldInvalid("last", modalGuest.last)
                      ? "is-error"
                      : ""
                  }`}
                >
                  <label>Last Name</label>
                  <input
                    type="text"
                    value={modalGuest.last}
                    onChange={(e) =>
                      setModalGuest((p) => ({ ...p, last: e.target.value }))
                    }
                    onBlur={() =>
                      setModalTouched((p) => ({ ...p, last: true }))
                    }
                    placeholder="Last name"
                  />
                  {isModalFieldInvalid("last", modalGuest.last) && (
                    <span className="hgd-error">Required</span>
                  )}
                </div>
              </div>
              <div className="hgd-form-grid hgd-contact-grid">
                <div className="hgd-field">
                  <label>Email (optional)</label>
                  <input
                    type="email"
                    value={modalGuest.email}
                    onChange={(e) =>
                      setModalGuest((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="email@example.com"
                  />
                </div>
                <div className="hgd-field">
                  <label>Mobile (optional)</label>
                  <div className="hgd-phone-row">
                    <select
                      value={modalGuest.countryCode}
                      onChange={(e) =>
                        setModalGuest((p) => ({
                          ...p,
                          countryCode: e.target.value,
                        }))
                      }
                      className="hgd-country-code"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      maxLength={10}
                      value={modalGuest.phone}
                      onChange={(e) =>
                        setModalGuest((p) => ({
                          ...p,
                          phone: e.target.value.replace(/\D/g, ""),
                        }))
                      }
                      placeholder="10-digit number"
                      className="hgd-input-grow"
                    />
                  </div>
                </div>
              </div>
            </div>
            <footer className="hgd-modal-footer">
              <button
                type="button"
                className="hgd-btn-secondary"
                onClick={closeGuestModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="hgd-btn-primary"
                onClick={saveAdditionalGuest}
              >
                Add Guest
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
