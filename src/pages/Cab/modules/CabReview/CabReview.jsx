import { useState, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  MdLocationOn,
  MdDirectionsCar,
  MdPerson,
  MdReceipt,
  MdLockOutline,
  MdSecurity,
  MdCurrencyRupee,
  MdAccessTime,
  MdAcUnit,
  MdPhone,
  MdEmail,
  MdWc,
  MdEdit,
  MdCheckCircle,
  MdStickyNote2,
} from "react-icons/md";
import Header from "../../../../components/common/Header/Header";
import {
  defaultCabSearch,
  getCabFareBreakup,
} from "../../shared/cabData";
import "./CabReview.css";
import logoWhite from "../../../../assets/images/logo/logo-dark.png";

export default function CabReview({
  cabSearch,
  cabBooking,
  rider,
  promo,
  setPromo,
  setCabBooking,
}) {
  const navigate = useNavigate();
  const voucherRef = useRef(null);
  const [assignDriverChecked, setAssignDriverChecked] = useState(() => {
    try {
      if (sessionStorage.getItem("yt_driver_assigned") === "true") return true;
      if (cabBooking?.isDriverAssigned || cabBooking?.cab?.isDriverAssigned) return true;
    } catch {}
    return false;
  });

  const defaultDriver = {
    name: "Rajesh Kumar (Partner Driver)",
    phone: "+91 99887 76655",
    rating: "4.9",
    trips: "1,450",
    isAssigned: true,
  };

  const handleToggleAssignDriver = (checked) => {
    setAssignDriverChecked(checked);
    const driverObj = checked ? defaultDriver : null;

    const updatedBooking = {
      ...(effectiveCabBooking || {}),
      driver: driverObj,
      isDriverAssigned: checked,
    };

    if (setCabBooking) {
      setCabBooking(updatedBooking);
    }

    try {
      sessionStorage.setItem("yt_cab_booking", JSON.stringify(updatedBooking));
      sessionStorage.setItem("yt_driver_assigned", checked ? "true" : "false");
    } catch {}
  };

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
        filename: `YatraB2B-Voucher-AssignedDriver.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      }).from(el).save();
    } catch { alert("Could not load PDF library. Check your internet connection."); }
  };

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

  const cab = effectiveCabBooking?.cab;
  const search = cabSearch || defaultCabSearch;

  const rawBaseFare = Number(
    effectiveCabBooking?.fare?.baseFare ||
    effectiveCabBooking?.fare?.base ||
    cab?.fare ||
    cab?.feeQuote?.baseFare ||
    cab?.backendRate?.fare?.totalAmount ||
    cab?.backendRate?.fare?.baseFare ||
    2450
  );

  const rawTaxes = Number(
    effectiveCabBooking?.fare?.taxes ||
    cab?.feeQuote?.convenienceFeeAndTaxes ||
    Math.round(rawBaseFare * 0.05) ||
    144
  );

  const rawDiscount = Number(effectiveCabBooking?.fare?.discount || 0);

  const fare = {
    baseFare: rawBaseFare,
    taxes: rawTaxes,
    discount: rawDiscount,
    grandTotal: rawBaseFare + rawTaxes - rawDiscount,
  };

  const formatMoney = (val) => {
    const num = Number(val);
    if (isNaN(num) || num <= 0) return "₹0";
    return `₹${num.toLocaleString("en-IN")}`;
  };

  const totalSavings = promo ? 100 : 0;

  return (
    <>
      <Header />
      <main className="sb-container">
        <section className="sb-rider-hero-banner" aria-label="Booking Header">
          <div className="sb-rider-hero-overlay">
            <div className="sb-rider-hero-content">
              <span className="sb-rider-hero-badge">
                <MdDirectionsCar className="sb-rider-hero-badge-icon" />
                <span>Cab booking</span>
              </span>

              <h1 className="sb-rider-hero-title">Cab Booking Details</h1>
              <p className="sb-rider-hero-subtitle">
                Check the route, rider details and fare before payment.
              </p>

              {/* Glassmorphism Feature Cards */}
              <div className="sb-rider-feature-cards">
                <div className="sb-rider-glass-card">
                  <div className="sb-rider-glass-icon-wrapper">
                    <MdSecurity className="sb-rider-glass-icon" />
                  </div>
                  <div className="sb-rider-glass-text">
                    <h6>Safe & Secure</h6>
                    <p>Verified drivers</p>
                  </div>
                </div>

                <div className="sb-rider-glass-card">
                  <div className="sb-rider-glass-icon-wrapper">
                    <MdCurrencyRupee className="sb-rider-glass-icon" />
                  </div>
                  <div className="sb-rider-glass-text">
                    <h6>Best Price Guarantee</h6>
                    <p>No hidden charges</p>
                  </div>
                </div>

                <div className="sb-rider-glass-card">
                  <div className="sb-rider-glass-icon-wrapper">
                    <MdAccessTime className="sb-rider-glass-icon" />
                  </div>
                  <div className="sb-rider-glass-text">
                    <h6>On-time Pickup</h6>
                    <p>Reliable, always</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="sb-flow-layout">
          <div className="sb-review-main-stack">
            {/* Trip Summary Card */}
            <section
              className="sb-card sb-review-card"
              aria-label="Trip Summary"
            >
              <div className="sb-card-header-group">
                <div className="review-card-header">
                  <div className="sb-title-icon-container">
                    <MdLocationOn className="sb-title-icon" />
                  </div>
                  <div className="sb-card-header-meta">
                    <h2 className="sb-card-title">Trip summary</h2>
                  </div>
                </div>
                <button
                  type="button"
                  className="sb-review-btn-outline-action"
                  onClick={() => navigate("/cab-results")}
                >
                  Edit Trip
                </button>
              </div>

              <div className="sb-review-route-display-row">
                <div className="sb-review-route-node-point">
                  <span className="sb-review-dot-indicator sb-review-dot-start"></span>
                  <span className="sb-review-route-location-text">
                    {search.pickup}
                  </span>
                </div>
                <div className="sb-review-route-connector-line"></div>
                <div className="sb-review-route-node-point">
                  <span className="sb-review-dot-indicator sb-review-dot-end"></span>
                  <span className="sb-review-route-location-text">
                    {search.drop}
                  </span>
                </div>
              </div>

              <div className="sb-review-route-meta-info">
                <span style={{ textTransform: "capitalize", fontWeight: "600" }}>{(search.tripType || "One Way").replace("-", " ")}</span>
                <span className="sb-meta-bullet">•</span>
                <span>
                  Departure: {search.pickupDate} at {search.pickupTime}
                </span>
                {search.returnDate && (
                  <>
                    <span className="sb-meta-bullet">•</span>
                    <span>Return: {search.returnDate}</span>
                  </>
                )}
              </div>
            </section>

            {/* Cab Summary Card */}
            <section
              className="sb-card sb-review-card"
              aria-label="Cab Summary"
            >
              <div className="sb-card-header-group">
                <div className="review-card-header">
                  <div className="sb-title-icon-container">
                    <MdDirectionsCar className="sb-title-icon" />
                  </div>
                  <div className="sb-card-header-meta">
                    <h2 className="sb-card-title">Cab summary</h2>
                  </div>
                </div>

                <div className="sb-review-assign-driver-box">
                  <label className="sb-review-assign-driver-checkbox-label">
                    <input
                      type="checkbox"
                      className="sb-review-assign-driver-checkbox"
                      checked={assignDriverChecked}
                      onChange={(e) => handleToggleAssignDriver(e.target.checked)}
                    />
                    <span>Assign Driver &amp; Print Voucher</span>
                  </label>
                </div>
              </div>

              <div className="sb-review-cab-row-content">
                <div className="sb-review-cab-img-wrapper">
                  {cab?.image && <img src={cab.image} alt={cab.name || "Cab"} />}
                </div>
                <div className="sb-review-cab-details">
                  <h3 className="sb-review-cab-name">
                    {cab?.type || ""}{" "}
                    <span className="sb-review-cab-model-divider">-</span>{" "}
                    <span className="sb-review-cab-model-name">
                      {cab?.model || ""}
                    </span>
                  </h3>
                  <div className="sb-review-cab-specs-inline">
                    <span>
                      <MdPerson className="sb-review-spec-inline-icon" />{" "}
                      {cab?.seats || 4} Seats
                    </span>
                    <span className="sb-review-spec-separator">•</span>
                    <span>
                      <MdAcUnit className="sb-review-spec-inline-icon" />{" "}
                      {cab?.ac ? "AC" : "Non-AC"}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Upgraded Rider Details Summary Card */}
            {/* Upgraded Rider Details Summary Card */}
            <section
              className="sb-card sb-review-card sb-review-rider-upgraded-card"
              aria-label="Rider Details Summary"
            >
              <div className="sb-card-header-group">
                <div className="review-card-header">
                  <div className="sb-title-icon-container" style={{ background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)", color: "#1d4ed8" }}>
                    <MdPerson className="sb-title-icon" />
                  </div>
                  <div className="sb-card-header-meta">
                    <h2 className="sb-card-title">Passenger &amp; Contact Summary</h2>
                    <p className="sb-card-subtitle" style={{ fontSize: "13px", color: "#64748b", margin: "2px 0 0" }}>
                      Driver &amp; trip notifications will be sent to this contact
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="sb-review-btn-outline-action"
                  onClick={() => navigate("/cab/rider-details")}
                  style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                  <MdEdit style={{ fontSize: "14px" }} /> Edit Info
                </button>
              </div>

              {/* Rider Avatar Banner */}
              <div className="sb-review-rider-profile-header">
                <div className="sb-review-rider-avatar">
                  {rider?.name ? rider.name.charAt(0).toUpperCase() : "G"}
                </div>
                <div className="sb-review-rider-main-info">
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <h3 className="sb-review-rider-name">{rider?.name || "Guest Rider"}</h3>
                    <span className="sb-review-rider-verified-badge">
                      <MdCheckCircle style={{ fontSize: "13px" }} /> Verified Primary Contact
                    </span>
                  </div>
                  <span className="sb-review-rider-sub">Passenger details for booking voucher &amp; driver dispatch</span>
                </div>
              </div>

              {/* Upgraded 2-Column Info Grid */}
              <div className="sb-review-upgraded-info-grid">
                <div className="sb-review-info-tile">
                  <div className="sb-review-tile-icon-box">
                    <MdPhone />
                  </div>
                  <div className="sb-review-tile-content">
                    <span className="sb-review-tile-label">Phone Number</span>
                    <strong className="sb-review-tile-value">
                      {rider?.countryCode || "+91"} {rider?.phone || "Not provided"}
                    </strong>
                  </div>
                </div>

                <div className="sb-review-info-tile">
                  <div className="sb-review-tile-icon-box">
                    <MdEmail />
                  </div>
                  <div className="sb-review-tile-content">
                    <span className="sb-review-tile-label">Email Address</span>
                    <strong className="sb-review-tile-value">
                      {rider?.email || "Not provided"}
                    </strong>
                  </div>
                </div>

                <div className="sb-review-info-tile">
                  <div className="sb-review-tile-icon-box">
                    <MdWc />
                  </div>
                  <div className="sb-review-tile-content">
                    <span className="sb-review-tile-label">Gender</span>
                    <strong className="sb-review-tile-value">
                      {rider?.gender || "Not provided"}
                    </strong>
                  </div>
                </div>

                <div className="sb-review-info-tile sb-review-tile-full">
                  <div className="sb-review-tile-icon-box" style={{ background: "#fef3c7", color: "#d97706" }}>
                    <MdLocationOn />
                  </div>
                  <div className="sb-review-tile-content">
                    <span className="sb-review-tile-label">Pickup Location</span>
                    <strong className="sb-review-tile-value">
                      {rider?.pickupLocation || search.pickup || "Not provided"}
                    </strong>
                  </div>
                </div>

                {rider?.instructions && (
                  <div className="sb-review-info-tile sb-review-tile-full sb-review-tile-instructions">
                    <div className="sb-review-tile-icon-box" style={{ background: "#e0e7ff", color: "#4338ca" }}>
                      <MdStickyNote2 />
                    </div>
                    <div className="sb-review-tile-content">
                      <span className="sb-review-tile-label">Pickup &amp; Flight Instructions</span>
                      <strong className="sb-review-tile-value" style={{ fontWeight: "500", color: "#334155", whitespace: "pre-line" }}>
                        {rider.instructions}
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Sidebar Stack */}
          <aside className="sb-review-sidebar-stack">
            <div className="sb-card sb-review-fare-card">
              <h3 className="sb-review-sidebar-heading">
                <MdReceipt className="sb-review-sidebar-icon" /> Fare Summary
              </h3>

              <div className="sb-review-fare-rows">
                <div className="sb-review-fare-line">
                  <span>Base Fare</span>
                  <span>{formatMoney(fare.baseFare)}</span>
                </div>
                <div className="sb-review-fare-line">
                  <span>Taxes & Service Fees</span>
                  <span>{formatMoney(fare.taxes)}</span>
                </div>
                {fare.discount > 0 && (
                  <div className="sb-review-fare-line sb-review-discount">
                    <span>Discount</span>
                    <span>-{formatMoney(fare.discount)}</span>
                  </div>
                )}
                {totalSavings > 0 && (
                  <div className="sb-review-fare-line sb-review-discount">
                    <span>Promo Savings</span>
                    <span>-{formatMoney(totalSavings)}</span>
                  </div>
                )}
              </div>

              <div className="sb-review-divider"></div>

              <div className="sb-review-total-line">
                <span>Total Amount</span>
                <strong>{formatMoney(fare.grandTotal - totalSavings)}</strong>
              </div>

              <button
                type="button"
                className="sb-continue-btn sb-review-pay-btn"
                onClick={() => navigate("/cab/payment")}
              >
                Proceed to Payment
              </button>

              <div className="sb-review-secure-tag">
                <MdLockOutline /> 100% Safe & Encrypted Payment
              </div>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
