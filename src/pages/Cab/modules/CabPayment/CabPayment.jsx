import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import {
  getCabFareBreakup,
  money,
  paymentMethods,
} from "../../shared/cabData";
import "./CabPayment.css";
import { saveLocalCabBooking } from "../../../../utils/localCabBookings";
import { bookCabApi } from "../../../../services/cabService";
import logoWhite from "../../../../assets/images/logo/logo-dark.png";

const COMMON_UPI_HANDLES = ["@okicici", "@ybl", "@paytm", "@okhdfcbank", "@okaxis", "@sbi"];

const POPULAR_BANKS = [
  { code: "HDFC", name: "HDFC Bank" },
  { code: "SBI", name: "State Bank of India" },
  { code: "ICICI", name: "ICICI Bank" },
  { code: "AXIS", name: "Axis Bank" },
  { code: "KOTAK", name: "Kotak Mahindra Bank" },
  { code: "PNB", name: "Punjab National Bank" },
];

const POPULAR_WALLETS = [
  { id: "paytm", name: "Paytm Wallet" },
  { id: "phonepe", name: "PhonePe Wallet" },
  { id: "mobikwik", name: "MobiKwik" },
  { id: "amazonpay", name: "Amazon Pay" },
];

const AVAILABLE_COUPONS = [
  {
    code: "YATRA100",
    discount: 100,
    title: "Flat ₹100 OFF",
    description: "Flat ₹100 instant discount on all cab bookings",
    badge: "POPULAR",
  },
  {
    code: "FIRSTCAB",
    discount: 250,
    title: "Flat ₹250 OFF",
    description: "Flat ₹250 discount for first-time cab users",
    badge: "NEW USER",
  },
  {
    code: "AIRPORT150",
    discount: 150,
    title: "Flat ₹150 OFF",
    description: "Flat ₹150 discount on Airport transfers",
    badge: "AIRPORT",
  },
  {
    code: "B2BSPECIAL",
    discount: 200,
    title: "Flat ₹200 OFF",
    description: "Flat ₹200 corporate agent cashback discount",
    badge: "B2B EXCLUSIVE",
  },
  {
    code: "WEEKENDCAB",
    discount: 180,
    title: "Flat ₹180 OFF",
    description: "Flat ₹180 OFF on weekend intercity outstation rides",
    badge: "WEEKEND",
  },
];

export default function CabPayment({ cabSearch, cabBooking, rider, promo, onConfirm }) {
  const navigate = useNavigate();
  const voucherRef = useRef(null);

  // Coupon state management
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const stored = sessionStorage.getItem("yt_applied_coupon");
      if (stored) return JSON.parse(stored);
    } catch {}
    return promo ? { code: "YATRA100", discount: 100, title: "Flat ₹100 OFF" } : null;
  });
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  const handleApplyCoupon = (codeToApply) => {
    const code = (codeToApply || couponInput).trim().toUpperCase();
    setCouponError("");
    setCouponSuccess("");
    if (!code) {
      setCouponError("Please enter a valid coupon code");
      return;
    }
    const found = AVAILABLE_COUPONS.find((c) => c.code === code);
    if (found) {
      setAppliedCoupon(found);
      setCouponSuccess(`🎉 Coupon '${found.code}' applied! Saved ₹${found.discount}`);
      setCouponInput("");
      try {
        sessionStorage.setItem("yt_applied_coupon", JSON.stringify(found));
      } catch {}
    } else {
      setCouponError("Invalid coupon code. Try YATRA100, FIRSTCAB or AIRPORT150");
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponSuccess("");
    setCouponError("");
    try {
      sessionStorage.removeItem("yt_applied_coupon");
    } catch {}
  };

  // Voucher modal state
  const [showVoucher, setShowVoucher] = useState(false);
  const [confirmData, setConfirmData]  = useState(null);

  // State management
  const [method, setMethod] = useState("upi");
  const [agree, setAgree] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedBank, setSelectedBank] = useState("");
  const [selectedWallet, setSelectedWallet] = useState("");

  // Retrieve stored data fallbacks
  const effectiveCabBooking = useMemo(() => {
    if (cabBooking?.cab) return cabBooking;
    try {
      const stored = sessionStorage.getItem("yt_cab_booking");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.cab) return parsed;
      }
    } catch {}
    return cabBooking;
  }, [cabBooking]);

  const effectiveRider = useMemo(() => {
    if (rider?.name || rider?.phone) return rider;
    try {
      const stored = sessionStorage.getItem("yt_cab_rider");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.name) return parsed;
      }
    } catch {}
    return rider || { name: "Guest Traveller", phone: "+91 9876543210", email: "traveller@yatrab2b.com" };
  }, [rider]);

  const effectiveCabSearch = useMemo(() => {
    if (cabSearch?.pickup || cabSearch?.tripType) return cabSearch;
    if (effectiveCabBooking?.search) return effectiveCabBooking.search;
    if (effectiveCabBooking?.backendRequest) {
      const br = effectiveCabBooking.backendRequest;
      return {
        pickup: br.pickup || br.from || "",
        drop: br.drop || br.to || "",
        tripType: br.tripType || "one-way",
        pickupDate: br.pickupDate || br.date || "",
        pickupTime: br.pickupTime || br.time || "",
        returnDate: br.returnDate || "",
        rentalPackage: br.rentalPackage || null,
      };
    }
    try {
      const stored = sessionStorage.getItem("yt_cab_search");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.pickup || parsed?.tripType) return parsed;
      }
    } catch {}
    return cabSearch || {};
  }, [cabSearch, effectiveCabBooking]);

  const cab = effectiveCabBooking?.cab;

  const driverData = cab?.driver || effectiveCabBooking?.driver || confirmData?.driver || null;
  const isDriverAssigned = Boolean(
    cab?.isDriverAssigned ||
    cab?.driverAssigned ||
    effectiveCabBooking?.isDriverAssigned ||
    confirmData?.isDriverAssigned ||
    sessionStorage.getItem("yt_driver_assigned") === "true" ||
    (driverData && driverData?.name && driverData?.name !== "Driver will be assigned" && driverData?.isAssigned !== false)
  );

  const tripTypeLabel = useMemo(() => {
    const type = effectiveCabSearch?.tripType || cab?.tripType || "one-way";
    if (type === "round-trip") return "Round Trip";
    if (type === "airport") return "Airport Transfer";
    if (type === "rental") return "Hourly Rental";
    return "One-Way";
  }, [effectiveCabSearch, cab]);

  const pickupLocation = effectiveCabSearch?.pickup || cab?.pickup || "Origin";
  const dropLocation = effectiveCabSearch?.drop || cab?.drop || (effectiveCabSearch?.tripType === "rental" ? "Hourly Package" : "Destination");
  const pickupDateDisplay = effectiveCabSearch?.pickupDate || cab?.pickupDate || "—";
  const returnDateDisplay = effectiveCabSearch?.returnDate || cab?.returnDate || "";
  const isRentalTrip = (effectiveCabSearch?.tripType || cab?.tripType) === "rental";
  const isRoundTripBooking = (effectiveCabSearch?.tripType || cab?.tripType) === "round-trip";

  // Form values state
  const [formData, setFormData] = useState({
    upiId: "",
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  // Validation state
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const fare = effectiveCabBooking?.fare || getCabFareBreakup(cab);
  const rawBaseFare = Number(cab?.fare || fare?.base || 0);
  const rawTaxes = Number(fare?.taxes || fare?.convenience || 0);
  const couponDiscount = appliedCoupon ? Number(appliedCoupon.discount) : 0;
  const payable = Math.max(0, (rawBaseFare + rawTaxes) - couponDiscount);

  // Dynamic input formatting & validation rules
  useEffect(() => {
    validateForm();
  }, [formData, method, selectedBank, selectedWallet]);

  const validateForm = () => {
    let newErrors = {};

    if (method === "upi") {
      const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/;
      if (!formData.upiId.trim()) {
        newErrors.upiId = "UPI ID is required";
      } else if (!upiRegex.test(formData.upiId.trim())) {
        newErrors.upiId = "Invalid UPI ID format (e.g. username@okicici)";
      } else if (formData.upiId.trim().length < 5) {
        newErrors.upiId = "UPI ID is too short";
      }
    }

    if (method === "card") {
      if (!formData.cardName.trim()) {
        newErrors.cardName = "Cardholder name is required";
      }
      const cardClean = formData.cardNumber.replace(/\s+/g, "");
      if (!formData.cardNumber) {
        newErrors.cardNumber = "Card number is required";
      } else if (cardClean.length !== 16) {
        newErrors.cardNumber = "Card number must be 16 digits";
      }

      if (!formData.expiry) {
        newErrors.expiry = "Expiry required";
      } else if (!/^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(formData.expiry)) {
        newErrors.expiry = "Use MM/YY format";
      } else {
        const [mm, yy] = formData.expiry.split("/").map(Number);
        const now = new Date();
        const curMm = now.getMonth() + 1;
        const curYy = Number(String(now.getFullYear()).slice(2));
        if (yy < curYy || (yy === curYy && mm < curMm)) {
          newErrors.expiry = "Card has expired";
        }
      }

      if (!formData.cvv) {
        newErrors.cvv = "CVV required";
      } else if (formData.cvv.length !== 3) {
        newErrors.cvv = "CVV must be 3 digits";
      }
    }

    if (method === "netbanking" && !selectedBank) {
      newErrors.bank = "Please select your bank";
    }

    if (method === "wallet" && !selectedWallet) {
      newErrors.wallet = "Please select a wallet operator";
    }

    setErrors(newErrors);
  };

  const getCardBrand = (number) => {
    const clean = number.replace(/\D/g, "");
    if (/^4/.test(clean)) return "Visa";
    if (/^5[1-5]/.test(clean) || /^2[2-7]/.test(clean)) return "Mastercard";
    if (/^60|^65|^508|^353/.test(clean)) return "RuPay";
    if (/^3[47]/.test(clean)) return "Amex";
    return null;
  };

  const cardBrand = getCardBrand(formData.cardNumber);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let formattedValue = value;

    if (name === "cardNumber") {
      formattedValue = value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim().slice(0, 19);
    } else if (name === "expiry") {
      formattedValue = value.replace(/\D/g, "");
      if (formattedValue.length > 2) {
        formattedValue = `${formattedValue.slice(0, 2)}/${formattedValue.slice(2, 4)}`;
      }
      formattedValue = formattedValue.slice(0, 5);
    } else if (name === "cvv") {
      formattedValue = value.replace(/\D/g, "").slice(0, 3);
    }

    setFormData((prev) => ({ ...prev, [name]: formattedValue }));
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleApplyUpiHandle = (handle) => {
    const username = formData.upiId.split("@")[0] || formData.upiId;
    const newUpi = username ? `${username}${handle}` : `user${handle}`;
    setFormData((prev) => ({ ...prev, upiId: newUpi }));
    setTouched((prev) => ({ ...prev, upiId: true }));
  };

  const isFormValid = () => {
    if (!agree) return false;
    if (method === "upi") return !errors.upiId && Boolean(formData.upiId.trim());
    if (method === "card") return !errors.cardName && !errors.cardNumber && !errors.expiry && !errors.cvv && Boolean(formData.cardNumber);
    if (method === "netbanking") return Boolean(selectedBank);
    if (method === "wallet") return Boolean(selectedWallet);
    return true;
  };

  const payNow = async (e) => {
    e.preventDefault();
    if (!isFormValid() || isSubmitting) return;

    setIsSubmitting(true);

    const bookingPayload = {
      cab,
      rider: effectiveRider,
      search: effectiveCabSearch,
      amount: payable,
      method,
    };

    try {
      const apiResult = await bookCabApi(bookingPayload);
      const localBooking = saveLocalCabBooking({ search: cabSearch, cab, rider: effectiveRider, amount: payable });
      const bookingId = apiResult?.bookingId || localBooking.bookingRef;
      
      const result = {
        status: "SUCCESS",
        method,
        amount: payable,
        bookingId: bookingId,
        referenceId: bookingId,
        apiData: apiResult?.apiData || null,
      };
      setIsSubmitting(false);
      onConfirm?.(result);
      setConfirmData(result);
      setShowVoucher(true);
      setTimeout(() => {
        window.print();
      }, 800);
    } catch (err) {
      const localBooking = saveLocalCabBooking({ search: cabSearch, cab, rider: effectiveRider, amount: payable });
      const result = {
        status: "SUCCESS",
        method,
        amount: payable,
        bookingId: localBooking.bookingRef,
        referenceId: localBooking.bookingRef,
      };
      setIsSubmitting(false);
      onConfirm?.(result);
      setConfirmData(result);
      setShowVoucher(true);
      setTimeout(() => {
        window.print();
      }, 800);
    }
  };

  /* ── OTP generator (deterministic from bookingId) ── */
  const startOtp = confirmData?.bookingId
    ? String(confirmData.bookingId).replace(/\D/g, "").slice(-4).padStart(4, "7")
    : "7284";

  /* ── PDF Download (CDN html2pdf) ── */
  const handleDownloadPdf = async () => {
    const el = voucherRef.current;
    if (!el) return;
    const loadLib = () =>
      new Promise((resolve, reject) => {
        if (window.html2pdf) { resolve(window.html2pdf); return; }
        const s = document.createElement("script");
        s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
        s.onload = () => resolve(window.html2pdf);
        s.onerror = () => reject(new Error("CDN load failed"));
        document.head.appendChild(s);
      });
    try {
      const h2p = await loadLib();
      h2p().set({
        margin: [8, 8, 8, 8],
        filename: `YatraB2B-Voucher-${confirmData?.bookingId || "booking"}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      }).from(el).save();
    } catch { alert("Could not load PDF library. Check your internet connection."); }
  };

  return (
    <>
      {/* ══════════ VOUCHER POPUP MODAL ══════════ */}
      {showVoucher && (
        <div className="cpay-voucher-overlay" role="dialog" aria-modal="true" aria-label="Booking Voucher">
          <div className="cpay-voucher-modal">

            {/* Sticky top bar */}
            <div className="cpay-voucher-topbar">
              <div className="cpay-voucher-topbar-left">
                <i className="bi bi-check-circle-fill" style={{ color: "#16a34a", fontSize: "2rem" }} />
                <span>Booking Confirmed!</span>
              </div>
              <div className="cpay-voucher-topbar-actions">
                <button className="cpay-vbtn cpay-vbtn-print" onClick={() => window.print()}>
                  <i className="bi bi-printer" /> Print
                </button>
                <button className="cpay-vbtn cpay-vbtn-pdf" onClick={handleDownloadPdf}>
                  <i className="bi bi-file-earmark-pdf" /> Download PDF
                </button>
                <button className="cpay-vbtn cpay-vbtn-home" onClick={() => navigate("/")}>
                  <i className="bi bi-house-door" /> Home
                </button>
                <button className="cpay-vbtn cpay-vbtn-close" onClick={() => setShowVoucher(false)} aria-label="Close">
                  <i className="bi bi-x-lg" />
                </button>
              </div>
            </div>

            {/* ── Printable voucher body ── */}
            <div className="cpay-voucher-body" ref={voucherRef}>

              {/* HEADER */}
              <div className="cpay-v-header">
                <div className="cpay-v-brand">
                  <div className="cpay-v-logo"><img src={logoWhite} alt="YatraB2B" className="cpay-v-logo-img" /></div>
                  <p className="cpay-v-tagline">Official E-Ticket &amp; Booking Voucher</p>
                  <p className="cpay-v-support"><i className="bi bi-headset" /> 1800-209-3090 &nbsp;|&nbsp; support@yatrab2b.com</p>
                </div>
                <div className="cpay-v-meta">
                  <div className="cpay-v-meta-item">
                    <span>Booking ID</span>
                    <strong className="cpay-v-bid">{confirmData?.bookingId || confirmData?.referenceId || "YTB-CAB-DEMO"}</strong>
                  </div>
                  <div className="cpay-v-meta-item">
                    <span>Date</span>
                    <strong>{new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</strong>
                  </div>
                  <div className="cpay-v-meta-item">
                    <span>Status</span>
                    <span className="cpay-v-status-badge">CONFIRMED</span>
                  </div>
                </div>
              </div>

              {/* ROUTE BANNER */}
              <div className="cpay-v-route">
                <div className="cpay-v-route-point">
                  <i className="bi bi-geo-alt-fill cpay-v-dot-from" />
                  <div>
                    <span className="cpay-v-route-tag">PICKUP</span>
                    <p className="cpay-v-route-city">{pickupLocation.split(",")[0]}</p>
                    <p className="cpay-v-route-addr">{pickupLocation}</p>
                  </div>
                </div>
                <div className="cpay-v-route-mid">
                  <span className="cpay-v-route-dist">{tripTypeLabel}</span>
                  <div className="cpay-v-route-line">
                    <span className="cpay-v-rdot" />
                    <span className="cpay-v-rtrack" />
                    <i className="bi bi-car-front-fill cpay-v-rcar" />
                    <span className="cpay-v-rtrack" />
                    <span className="cpay-v-rdot" />
                  </div>
                  <span className="cpay-v-route-dur">
                    {isRoundTripBooking && returnDateDisplay
                      ? `${pickupDateDisplay} → ${returnDateDisplay}`
                      : pickupDateDisplay}
                  </span>
                </div>
                <div className="cpay-v-route-point cpay-v-route-right">
                  <i className={isRentalTrip ? "bi bi-clock-history cpay-v-dot-to" : "bi bi-flag-fill cpay-v-dot-to"} />
                  <div>
                    <span className="cpay-v-route-tag">{isRentalTrip ? "PACKAGE" : "DROP"}</span>
                    <p className="cpay-v-route-city">
                      {isRentalTrip
                        ? (effectiveCabSearch?.rentalPackage || "Hourly Package")
                        : dropLocation.split(",")[0]}
                    </p>
                    <p className="cpay-v-route-addr">
                      {isRentalTrip ? "Local Hourly Rental" : dropLocation}
                    </p>
                  </div>
                </div>
              </div>

              {/* TIMING STRIP */}
              <div className="cpay-v-timing">
                {[
                  { icon: "bi-calendar-event", label: "Pickup Date", val: pickupDateDisplay },
                  { icon: "bi-clock-fill", label: "Pickup Time", val: effectiveCabSearch?.pickupTime || cab?.pickupTime || "—" },
                  { icon: "bi-person-fill", label: "Passenger", val: effectiveRider?.name || "Guest" },
                  { icon: "bi-credit-card", label: "Paid Via", val: confirmData?.method?.toUpperCase() || "ONLINE" },
                ].map((item) => (
                  <div key={item.label} className="cpay-v-timing-item">
                    <i className={`bi ${item.icon}`} />
                    <div>
                      <span>{item.label}</span>
                      <strong>{item.val}</strong>
                    </div>
                  </div>
                ))}
              </div>

              {/* BODY GRID */}
              <div className="cpay-v-grid">
                {/* LEFT */}
                <div className="cpay-v-left">
                  {/* Cab card */}
                  <div className="cpay-v-card">
                    <h3 className="cpay-v-card-title">
                      <i className="bi bi-car-front" /> {isDriverAssigned ? "Cab & Driver" : "Cab Details"}
                    </h3>
                    <div className="cpay-v-cab-row">
                      <div className="cpay-v-cab-icon"><i className="bi bi-car-front-fill" /></div>
                      <div>
                        <strong className="cpay-v-cab-cat">{cab?.type || "Sedan"}</strong>
                        <p className="cpay-v-cab-model">{cab?.model || cab?.models || "Maruti Suzuki Dzire or Similar"}</p>
                        <div className="cpay-v-cab-specs">
                          {cab?.seats && <span><i className="bi bi-people" /> {cab.seats} Seater</span>}
                          <span><i className="bi bi-snow" /> AC</span>
                        </div>
                      </div>
                    </div>
                    {isDriverAssigned && (
                      <>
                        {/* Driver */}
                        <div className="cpay-v-driver">
                          <i className="bi bi-person-circle cpay-v-driver-avatar" />
                          <div>
                            <strong>{driverData?.name || "Driver Assigned"}</strong>
                            <p>
                              {driverData?.phone
                                ? `Phone: ${driverData.phone}${driverData?.rating ? ` · ★ ${driverData.rating}` : ""}`
                                : "Driver details assigned"}
                            </p>
                          </div>
                        </div>
                        {/* OTP */}
                        <div className="cpay-v-otp">
                          <div className="cpay-v-otp-label"><i className="bi bi-lock-fill" /> Start Trip OTP</div>
                          <div className="cpay-v-otp-digits">
                            {startOtp.split("").map((d, i) => (
                              <span key={i} className="cpay-v-otp-digit">{d}</span>
                            ))}
                          </div>
                          <p className="cpay-v-otp-hint">Share this OTP with the driver to start your trip</p>
                        </div>
                      </>
                    )}
                  </div>
                  {/* Passenger */}
                  <div className="cpay-v-card">
                    <h3 className="cpay-v-card-title"><i className="bi bi-person-badge" /> Passenger</h3>
                    <div className="cpay-v-info-grid">
                      <div><span>Name</span><strong>{effectiveRider?.name || "Guest"}</strong></div>
                      <div><span>Phone</span><strong>{effectiveRider?.phone || "—"}</strong></div>
                      <div className="cpay-v-info-full"><span>Email</span><strong>{effectiveRider?.email || "—"}</strong></div>
                    </div>
                  </div>
                </div>

                {/* RIGHT */}
                <div className="cpay-v-right">
                 
                  {/* Policy */}
                  <div className="cpay-v-card cpay-v-policy">
                    <h3 className="cpay-v-card-title"><i className="bi bi-info-circle" /> Guidelines</h3>
                    <ul className="cpay-v-list">
                      <li><i className="bi bi-check2-circle cpay-green" /> Free cancellation up to 24 hrs before pickup</li>
                      <li><i className="bi bi-check2-circle cpay-green" /> Driver waiting time free for 30 min</li>
                      <li><i className="bi bi-x-circle-fill cpay-red" /> Extra KM charged at ₹14/km beyond contracted distance</li>
                      <li><i className="bi bi-x-circle-fill cpay-red" /> Meals &amp; hotel stays not included</li>
                      
                    </ul>
                  </div>

                   {/* Fare */}
                  <div className="cpay-v-card">
                    <h3 className="cpay-v-card-title"><i className="bi bi-receipt" /> Fare Summary</h3>
                    <table className="cpay-v-fare-table">
                      <tbody>
                        <tr><td>Base Fare</td><td>₹{rawBaseFare.toLocaleString("en-IN")}</td></tr>
                             {appliedCoupon && (
                           <tr className="cpay-v-disc">
                             <td>Promo Discount ({appliedCoupon.code})</td>
                             <td>- ₹{appliedCoupon.discount}</td>
                           </tr>
                         )}
                       </tbody>
                       <tfoot>
                         <tr className="cpay-v-total"><td><strong>Total Paid</strong></td><td><strong>₹{payable.toLocaleString("en-IN")}</strong></td></tr>
                         <tr className="cpay-v-zero"><td>Balance Due</td><td>₹0</td></tr>
                       </tfoot>
                     </table>
                     <div className="cpay-v-paid-stamp"><i className="bi bi-check-circle-fill" /> PAID IN FULL</div>
                   </div>
                 </div>
               </div>
               

               {/* FOOTER */}
               <div className="cpay-v-footer">
                 <div className="cpay-v-qr">
                   <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
                     <rect width="60" height="60" rx="6" fill="#f8fafc"/>
                     <rect x="5" y="5" width="20" height="20" rx="3" fill="#0f172a"/>
                     <rect x="8" y="8" width="14" height="14" rx="1" fill="#fff"/>
                     <rect x="11" y="11" width="8" height="8" fill="#0f172a"/>
                     <rect x="35" y="5" width="20" height="20" rx="3" fill="#0f172a"/>
                     <rect x="38" y="8" width="14" height="14" rx="1" fill="#fff"/>
                     <rect x="41" y="11" width="8" height="8" fill="#0f172a"/>
                     <rect x="5" y="35" width="20" height="20" rx="3" fill="#0f172a"/>
                     <rect x="8" y="38" width="14" height="14" rx="1" fill="#fff"/>
                     <rect x="11" y="41" width="8" height="8" fill="#0f172a"/>
                     <rect x="30" y="30" width="8" height="8" fill="#0f172a"/>
                     <rect x="42" y="30" width="12" height="6" fill="#0f172a"/>
                     <rect x="30" y="42" width="6" height="12" fill="#0f172a"/>
                     <rect x="40" y="40" width="14" height="14" rx="2" fill="#2563eb"/>
                     <rect x="7" y="51" width="10" height="10" rx="1" fill="#1e293b"/>
                   </svg>
                   <span>Scan to Verify</span>
                 </div>
                 <div className="cpay-v-footer-text">
                   <p className="cpay-v-thanks">🙏 Thank you for riding with <strong>YatraB2B</strong>!</p>
                   <p>For support: <strong>1800-209-3090</strong> | support@yatrab2b.com</p>
                 </div>
                 <div className="cpay-v-footer-legal">
                   <p>© {new Date().getFullYear()} YatraB2B Pvt. Ltd.</p>
                   <p>System-generated voucher, valid without signature.</p>
                 </div>
               </div>

             </div>{/* /cpay-voucher-body */}
           </div>{/* /cpay-voucher-modal */}
         </div>
       )}

      <Header />

      <section className="cab-payment-hero">
        <div className="cab-payment-hero__content">
          <span className="cab-payment-badge">Secure Checkout</span>
          <h1>Complete Your Cab Booking</h1>
          <p>Choose your preferred payment option and confirm your ride securely.</p>
        </div>
      </section>

      <main className="cab-payment-container">
        {/* LEFT COMPONENT */}
        <section className="cab-payment-left">
          {/* Traveller & Ride Summary Card */}
          <div className="cab-payment-card cab-payment-info-card">
            <div className="cab-payment-card__header">
              <div className="cpay-info-header-meta">
                <div className="cpay-info-icon-badge">
                  <i className="bi bi-person-vcard-fill" />
                </div>
                <div>
                  <h3>Traveller &amp; Journey Summary</h3>
                  <p className="cpay-info-sub">Confirmed passenger details for trip voucher</p>
                </div>
              </div>
              <span className="checkout-tag cpay-verified-tag">
                <i className="bi bi-patch-check-fill" /> Verified Passenger
              </span>
            </div>

            <div className="cab-payment-info-grid">
              <div className="cab-payment-info-tile">
                <div className="cpay-tile-icon"><i className="bi bi-person-fill" /></div>
                <div className="cpay-tile-content">
                  <span className="cpay-tile-label">Passenger Name</span>
                  <strong className="cpay-tile-val">{effectiveRider?.name || "Guest Traveller"}</strong>
                </div>
              </div>

              <div className="cab-payment-info-tile">
                <div className="cpay-tile-icon"><i className="bi bi-telephone-fill" /></div>
                <div className="cpay-tile-content">
                  <span className="cpay-tile-label">Mobile Contact</span>
                  <strong className="cpay-tile-val">{effectiveRider?.phone || "+91 9876543210"}</strong>
                </div>
              </div>

              <div className="cab-payment-info-tile">
                <div className="cpay-tile-icon"><i className="bi bi-envelope-fill" /></div>
                <div className="cpay-tile-content">
                  <span className="cpay-tile-label">Email Address</span>
                  <strong className="cpay-tile-val">{effectiveRider?.email || "traveller@yatrab2b.com"}</strong>
                </div>
              </div>

              <div className="cab-payment-info-tile">
                <div className="cpay-tile-icon cpay-tile-icon--car"><i className="bi bi-car-front-fill" /></div>
                <div className="cpay-tile-content">
                  <span className="cpay-tile-label">Booked Vehicle</span>
                  <strong className="cpay-tile-val">{cab?.name || cab?.type || "Standard Cab"}</strong>
                </div>
              </div>
            </div>
          </div>

         

          <form className="cab-payment-card" onSubmit={payNow} noValidate>
            <div className="cab-payment-card__header">
              <h3>
                <i className="bi bi-credit-card-2-front"></i>
                Payment Method
              </h3>
              <span>Select one option</span>
            </div>

            {/* Methods Grid */}
            <div className="cab-payment-methods" role="radiogroup" aria-label="Payment Methods">
              {paymentMethods.map((payment) => (
                <button
                  key={payment.key}
                  type="button"
                  role="radio"
                  aria-checked={method === payment.key}
                  className={`cab-payment-method ${method === payment.key ? "active" : ""}`}
                  onClick={() => setMethod(payment.key)}
                >
                  <div className="cab-payment-method__icon">
                    <i className={`bi ${payment.icon}`}></i>
                  </div>
                  <div className="cab-payment-method__info">
                    <h5>{payment.label}</h5>
                    <small>Fast & Secure</small>
                  </div>
                </button>
              ))}
            </div>

            {/* Dynamic Form UI Switcher */}
            <div className="cab-payment-form-wrapper">
              {/* UPI METHOD */}
              {method === "upi" && (
                <div className="animated-fade-in">
                  <div className={`cab-payment-field ${touched.upiId && errors.upiId ? "has-error" : touched.upiId ? "is-valid" : ""}`}>
                    <label htmlFor="upiId">
                      Enter VPA / Virtual Payment Address <span style={{ color: "#dc2626" }}>*</span>
                    </label>
                    <div className="input-input-container">
                      <input
                        id="upiId"
                        name="upiId"
                        type="text"
                        placeholder="e.g. mobile@upi or username@okicici"
                        value={formData.upiId}
                        onChange={handleInputChange}
                        onBlur={() => handleBlur("upiId")}
                        autoComplete="off"
                      />
                      {touched.upiId && !errors.upiId && formData.upiId && (
                        <i className="bi bi-check-circle-fill success-icon"></i>
                      )}
                    </div>
                    {touched.upiId && errors.upiId && <span className="error-message">{errors.upiId}</span>}
                  </div>

                  {/* UPI Quick Handles Suggestion Pills */}
                  <div className="upi-handles-suggestion">
                    <span style={{ fontSize: "1.2rem", color: "#64748b", fontWeight: "600" }}>Popular VPAs:</span>
                    {COMMON_UPI_HANDLES.map((handle) => (
                      <button
                        key={handle}
                        type="button"
                        className="upi-handle-chip"
                        onClick={() => {
                          const currentPrefix = formData.upiId.split("@")[0] || "9876543210";
                          setFormData((prev) => ({ ...prev, upiId: `${currentPrefix}${handle}` }));
                          setTouched((prev) => ({ ...prev, upiId: true }));
                        }}
                      >
                        {handle}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* CARD METHOD */}
              {method === "card" && (
                <div className="animated-fade-in">
                  <div className={`cab-payment-field ${touched.cardName && errors.cardName ? "has-error" : touched.cardName ? "is-valid" : ""}`}>
                    <label htmlFor="cardName">Cardholder Name</label>
                    <input id="cardName" name="cardName" type="text" placeholder="Name as printed on card" value={formData.cardName} onChange={handleInputChange} onBlur={() => handleBlur("cardName")} />
                    {touched.cardName && errors.cardName && <span className="error-message">{errors.cardName}</span>}
                  </div>
                  <div className={`cab-payment-field ${touched.cardNumber && errors.cardNumber ? "has-error" : touched.cardNumber ? "is-valid" : ""}`}>
                    <label htmlFor="cardNumber">Card Number</label>
                    <div className="input-input-container">
                      <input id="cardNumber" name="cardNumber" type="text" placeholder="1234 5678 9012 3456" value={formData.cardNumber} onChange={handleInputChange} onBlur={() => handleBlur("cardNumber")} />
                      {cardBrand && (
                        <span className="card-brand-badge" style={{ position: "absolute", right: "1.6rem", fontWeight: "800", color: "#2563eb", fontSize: "1.3rem" }}>
                          {cardBrand}
                        </span>
                      )}
                    </div>
                    {touched.cardNumber && errors.cardNumber && <span className="error-message">{errors.cardNumber}</span>}
                  </div>
                  <div className="cab-payment-grid">
                    <div className={`cab-payment-field ${touched.expiry && errors.expiry ? "has-error" : touched.expiry ? "is-valid" : ""}`}>
                      <label htmlFor="expiry">Expiry Date</label>
                      <input id="expiry" name="expiry" type="text" placeholder="MM/YY" value={formData.expiry} onChange={handleInputChange} onBlur={() => handleBlur("expiry")} />
                      {touched.expiry && errors.expiry && <span className="error-message">{errors.expiry}</span>}
                    </div>
                    <div className={`cab-payment-field ${touched.cvv && errors.cvv ? "has-error" : touched.cvv ? "is-valid" : ""}`}>
                      <label htmlFor="cvv">CVV Code</label>
                      <input id="cvv" name="cvv" type="password" placeholder="123" value={formData.cvv} onChange={handleInputChange} onBlur={() => handleBlur("cvv")} />
                      {touched.cvv && errors.cvv && <span className="error-message">{errors.cvv}</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* NETBANKING METHOD */}
              {method === "netbanking" && (
                <div className="animated-fade-in">
                  <div className="cab-payment-field">
                    <label htmlFor="bankSelect">Select NetBanking Provider</label>
                    <select id="bankSelect" value={selectedBank} onChange={(e) => setSelectedBank(e.target.value)} style={{ width: "100%", padding: "1.4rem 1.6rem", borderRadius: "1.2rem", border: "0.15rem solid #cbd5e1", fontSize: "1.4rem" }}>
                      <option value="">-- Select Bank --</option>
                      {POPULAR_BANKS.map((b) => (<option key={b.code} value={b.code}>{b.name}</option>))}
                    </select>
                  </div>
                </div>
              )}

              {/* WALLET METHOD */}
              {method === "wallet" && (
                <div className="animated-fade-in">
                  <div className="cab-payment-field">
                    <label htmlFor="walletSelect">Select Wallet Partner</label>
                    <select id="walletSelect" value={selectedWallet} onChange={(e) => setSelectedWallet(e.target.value)} style={{ width: "100%", padding: "1.4rem 1.6rem", borderRadius: "1.2rem", border: "0.15rem solid #cbd5e1", fontSize: "1.4rem" }}>
                      <option value="">-- Select Wallet --</option>
                      {POPULAR_WALLETS.map((w) => (<option key={w.id} value={w.id}>{w.name}</option>))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Terms and Conditions */}
            <div className="cab-payment-terms">
              <input id="cab-tnc" type="checkbox" checked={agree} onChange={() => setAgree((value) => !value)} />
              <label htmlFor="cab-tnc">
                I agree to the booking terms, cancellation policy and refund guidelines.
              </label>
            </div>
          </form>
        </section>

        {/* RIGHT ORDER SUMMARY */}
        <aside className="cab-payment-summary">
          <div className="cab-payment-summary__header">
            <h3>Booking Summary</h3>
            <span className="checkout-tag"><i className="bi bi-lock-fill"></i> Secure</span>
          </div>

          <div className="cab-payment-cab">
            <div className="cab-payment-cab__icon">
              {cab?.image && <img src={cab.image} alt={cab.name || "Cab"} />}
            </div>
            <div>
              <h4>{cab?.name || cab?.type || "Standard Cab"}</h4>
              <p>
                {cab?.models || cab?.model || ""} {cab?.seats ? `• ${cab.seats} Seater` : ""}
              </p>
            </div>
          </div>

          <div className="cab-payment-price">
            <div><span>Cab Base Fare</span><strong>{money(rawBaseFare)}</strong></div>
            <div><span>Taxes &amp; Fees</span><strong>{money(rawTaxes)}</strong></div>
            <div>
              <span>Promo Discount {appliedCoupon ? `(${appliedCoupon.code})` : ""}</span>
              <strong className="green">{appliedCoupon ? `- ${money(appliedCoupon.discount)}` : "₹0"}</strong>
            </div>
          </div>

          {/* Coupon Code Selector Card */}
          <div className="cpay-coupon-card">
            <div className="cpay-coupon-header">
              <i className="bi bi-tag-fill" style={{ color: "#2563eb" }} />
              <span>Offers &amp; Promo Codes</span>
            </div>

            {appliedCoupon ? (
              <div className="cpay-coupon-applied-box">
                <div>
                  <strong className="cpay-applied-code"><i className="bi bi-patch-check-fill" /> {appliedCoupon.code} Applied</strong>
                  <p className="cpay-applied-desc">You saved ₹{appliedCoupon.discount} on this ride!</p>
                </div>
                <button type="button" className="cpay-coupon-remove-btn" onClick={handleRemoveCoupon}>
                  Remove
                </button>
              </div>
            ) : (
              <div className="cpay-coupon-input-group">
                <input
                  type="text"
                  placeholder="Enter Promo Code (e.g. YATRA100)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleApplyCoupon();
                    }
                  }}
                />
                <button type="button" className="cpay-coupon-apply-btn" onClick={() => handleApplyCoupon()}>
                  Apply
                </button>
              </div>
            )}

            {couponError && (
              <div className="cpay-coupon-msg cpay-coupon-error">
                <i className="bi bi-exclamation-circle-fill" /> {couponError}
              </div>
            )}
            {couponSuccess && (
              <div className="cpay-coupon-msg cpay-coupon-success">
                <i className="bi bi-check-circle-fill" /> {couponSuccess}
              </div>
            )}

            {!appliedCoupon && (
              <div className="cpay-coupon-suggestions">
                <small className="cpay-sugg-title">Click to Apply Available Coupon:</small>
                <div className="cpay-sugg-chips">
                  {AVAILABLE_COUPONS.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      className="cpay-chip-btn"
                      onClick={() => handleApplyCoupon(c.code)}
                    >
                      <span className="cpay-chip-badge">{c.badge}</span>
                      <strong>{c.code}</strong>
                      <span className="cpay-chip-save">Save ₹{c.discount}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="cab-payment-total">
            <span>Total Payable</span>
            <span className="total-amount-highlight">{money(payable)}</span>
          </div>

          <button
            type="submit"
            className={`cab-payment-pay-btn ${isSubmitting ? "processing" : ""}`}
            disabled={!isFormValid() || isSubmitting}
            onClick={payNow}
          >
            {isSubmitting ? (
              <><span className="spinner"></span> Processing Payment...</>
            ) : (
              <><i className="bi bi-shield-check-fill margin-r"></i> Pay {money(payable)}</>
            )}
          </button>

          <div className="cab-payment-footer">
            <i className="bi bi-patch-check-fill green"></i>
            Secured by 256-bit SSL Encryption
          </div>
        </aside>
      </main>
    </>
  );
}
