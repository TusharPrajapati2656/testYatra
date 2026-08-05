import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { CAB_STEPS, defaultCabSearch, money } from "../../shared/cabData";
import "./CabConfirmation.css";
import logoWhite from "../../../../assets/images/logo/logo-white.png";

/* =====================================================================
   MOCK DATA — replace with real API data when available
   ===================================================================== */
const MOCK_BOOKING = {
  bookingId: "YTB-CAB-9823411",
  bookingDate: "29 Jul 2026, 04:15 PM",
  status: "CONFIRMED",
  customer: {
    name: "John Doe",
    phone: "+91 98765 43210",
    email: "john.doe@email.com",
  },
  trip: {
    type: "Outstation One-Way",
    pickupDate: "30 Jul 2026",
    pickupTime: "06:00 AM",
    from: "Indira Gandhi International Airport, Terminal 3, New Delhi",
    to: "Agra, Uttar Pradesh",
    distance: "~233 KM",
    duration: "~3 hrs 30 min",
  },
  cab: {
    category: "Sedan",
    model: "Maruti Suzuki Dzire or Similar",
    seats: 4,
    ac: true,
    luggage: "2 Medium Bags",
    numberPlate: "DL 01 AB 1234",
    startOtp: "7284",
    image: null,
  },
  driver: {
    name: "Rajesh Kumar",
    phone: "+91 99887 76655",
    rating: "4.8",
    trips: "1,240",
  },
  fare: {
    baseFare: 2450,
    gst: 123,
    toll: 180,
    driverAllowance: 250,
    discount: 0,
    total: 3003,
    paid: 3003,
    balanceDue: 0,
    paymentMode: "Online (UPI)",
  },
};

/* =====================================================================
   HELPER — QR Code placeholder (ASCII grid to simulate a QR box)
   ===================================================================== */
function QrPlaceholder({ value }) {
  return (
    <div className="cc-qr-box" title={`Scan to verify: ${value}`}>
      <div className="cc-qr-inner">
        <svg width="68" height="68" viewBox="0 0 68 68" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Finder pattern TL */}
          <rect x="2" y="2" width="20" height="20" rx="3" stroke="#1e293b" strokeWidth="2.5" fill="none"/>
          <rect x="7" y="7" width="10" height="10" rx="1" fill="#1e293b"/>
          {/* Finder pattern TR */}
          <rect x="46" y="2" width="20" height="20" rx="3" stroke="#1e293b" strokeWidth="2.5" fill="none"/>
          <rect x="51" y="7" width="10" height="10" rx="1" fill="#1e293b"/>
          {/* Finder pattern BL */}
          <rect x="2" y="46" width="20" height="20" rx="3" stroke="#1e293b" strokeWidth="2.5" fill="none"/>
          <rect x="7" y="51" width="10" height="10" rx="1" fill="#1e293b"/>
          {/* Data modules (simplified pattern) */}
          {[28,31,34,37,40,43,46].map((x, i) => (
            [28,31,34,37,40,43,46].map((y, j) => (
              (i + j) % 2 === 0 ? <rect key={`${x}-${y}`} x={x} y={y} width="2.5" height="2.5" fill="#1e293b"/> : null
            ))
          ))}
          {/* More data bits */}
          {[28,31,34].map((x, i) => (
            [46,49,52,55,58,61].map((y, j) => (
              (i * j) % 3 !== 1 ? <rect key={`b-${x}-${y}`} x={x} y={y} width="2.5" height="2.5" fill="#1e293b"/> : null
            ))
          ))}
        </svg>
      </div>
      <span className="cc-qr-label">Scan to Verify</span>
    </div>
  );
}

/* =====================================================================
   MAIN COMPONENT
   ===================================================================== */
export default function CabConfirmation({ cabSearch, cabBooking, rider, confirmation }) {
  const navigate = useNavigate();
  const voucherRef = useRef(null);

  // Merge real data with mock fallbacks
  const search  = cabSearch || defaultCabSearch;
  const realCab = cabBooking?.cab;
  const bk = {
    ...MOCK_BOOKING,
    bookingId: confirmation?.bookingId || confirmation?.referenceId || MOCK_BOOKING.bookingId,
    customer: {
      name: rider?.name || MOCK_BOOKING.customer.name,
      phone: rider?.phone || MOCK_BOOKING.customer.phone,
      email: rider?.email || MOCK_BOOKING.customer.email,
    },
    trip: {
      ...MOCK_BOOKING.trip,
      from: search.pickup || MOCK_BOOKING.trip.from,
      to: search.drop || MOCK_BOOKING.trip.to,
      pickupDate: search.pickupDate || MOCK_BOOKING.trip.pickupDate,
      pickupTime: search.pickupTime || MOCK_BOOKING.trip.pickupTime,
    },
    cab: {
      ...MOCK_BOOKING.cab,
      category: realCab?.type || MOCK_BOOKING.cab.category,
      model: realCab?.model || MOCK_BOOKING.cab.model,
      seats: realCab?.seats || MOCK_BOOKING.cab.seats,
    },
    fare: {
      ...MOCK_BOOKING.fare,
      total: confirmation?.amount || cabBooking?.fare?.total || MOCK_BOOKING.fare.total,
      paid: confirmation?.amount || cabBooking?.fare?.total || MOCK_BOOKING.fare.paid,
    },
  };

  // ── Print ──────────────────────────────────────────────────────────
  const handlePrint = () => window.print();

  // ── Download PDF (loads html2pdf.js from CDN at runtime) ───────────
  const handleDownloadPdf = async () => {
    const el = voucherRef.current;
    if (!el) return;

    // Load html2pdf.js from CDN if not already present
    const loadLib = () =>
      new Promise((resolve, reject) => {
        if (window.html2pdf) { resolve(window.html2pdf); return; }
        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
        script.onload = () => resolve(window.html2pdf);
        script.onerror = () => reject(new Error("Failed to load html2pdf.js"));
        document.head.appendChild(script);
      });

    try {
      const html2pdf = await loadLib();
      // Temporarily mark buttons to hide them in PDF snapshot
      document.querySelectorAll(".no-print").forEach((n) => n.setAttribute("data-pdf-hide", "1"));
      html2pdf()
        .set({
          margin: [8, 8, 8, 8],
          filename: `YatraB2B-Voucher-${bk.bookingId}.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(el)
        .save();
    } catch (err) {
      console.error(err);
      alert("Could not load PDF library. Please check your internet connection.");
    }
  };


  return (
    <>
      <Header />
      <Stepper steps={CAB_STEPS} currentStep={4} variant="banded" />

      {/* ── SUCCESS HERO ──────────────────────────────────────────── */}
      <section className="cc-hero-section no-print">
        <div className="cc-hero-inner">
          <div className="cc-hero-icon-wrap">
            <i className="bi bi-check-lg cc-hero-icon" />
          </div>
          <div>
            <h1 className="cc-hero-title">Booking Confirmed!</h1>
            <p className="cc-hero-sub">
              Your cab is reserved. Confirmation sent to{" "}
              <strong>{bk.customer.email}</strong>
            </p>
          </div>
          <span className="cc-confirmed-badge">
            <i className="bi bi-shield-check-fill" /> CONFIRMED
          </span>
        </div>
      </section>

      {/* ── ACTION BUTTONS ────────────────────────────────────────── */}
      <div className="cc-actions no-print">
        <button className="cc-btn cc-btn-outline" onClick={() => navigate("/bookings")}>
          <i className="bi bi-suitcase2" /> My Trips
        </button>
        <button className="cc-btn cc-btn-secondary" onClick={handlePrint}>
          <i className="bi bi-printer" /> Print Voucher
        </button>
        <button className="cc-btn cc-btn-primary" onClick={handleDownloadPdf}>
          <i className="bi bi-file-earmark-pdf" /> Download PDF
        </button>
        <button className="cc-btn cc-btn-ghost" onClick={() => navigate("/")}>
          <i className="bi bi-house-door" /> Back to Home
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          E-TICKET VOUCHER  (this section is printed / exported as PDF)
          ══════════════════════════════════════════════════════════════ */}
      <div className="cc-page-wrap" ref={voucherRef}>
        <div className="cc-voucher">

          {/* ─── VOUCHER HEADER ──────────────────────────────────── */}
          <div className="cc-voucher-header">
            <div className="cc-voucher-brand">
              <div className="cc-brand-logo">
                <img src={logoWhite} alt="YatraB2B" className="cpay-v-logo-img" />
              </div>
              <p className="cc-brand-tagline">Official E-Ticket &amp; Booking Voucher</p>
              <p className="cc-support-line">
                <i className="bi bi-headset" /> Support: <strong>1800-209-3090</strong> &nbsp;|&nbsp;
                <i className="bi bi-envelope" /> support@yatrab2b.com
              </p>
            </div>
            <div className="cc-voucher-meta">
              <div className="cc-meta-item">
                <span className="cc-meta-label">Booking ID</span>
                <strong className="cc-meta-value cc-booking-id">{bk.bookingId}</strong>
              </div>
              <div className="cc-meta-item">
                <span className="cc-meta-label">Booking Date</span>
                <strong className="cc-meta-value">{bk.bookingDate}</strong>
              </div>
              <div className="cc-meta-item">
                <span className="cc-meta-label">Status</span>
                <span className="cc-status-badge">{bk.status}</span>
              </div>
            </div>
          </div>

          {/* ─── ROUTE BANNER ────────────────────────────────────── */}
          <div className="cc-route-banner">
            <div className="cc-route-point">
              <i className="bi bi-geo-alt-fill cc-route-dot-from" />
              <div>
                <span className="cc-route-tag">PICKUP</span>
                <p className="cc-route-city">{bk.trip.from.split(",")[0]}</p>
                <p className="cc-route-addr">{bk.trip.from}</p>
              </div>
            </div>

            <div className="cc-route-line-wrap">
              <span className="cc-route-dist">{bk.trip.distance}</span>
              <div className="cc-route-line">
                <span className="cc-route-line-dot" />
                <span className="cc-route-line-track" />
                <i className="bi bi-car-front-fill cc-route-car" />
                <span className="cc-route-line-track" />
                <span className="cc-route-line-dot" />
              </div>
              <span className="cc-route-dur">{bk.trip.duration}</span>
            </div>

            <div className="cc-route-point cc-route-point-right">
              <i className="bi bi-flag-fill cc-route-dot-to" />
              <div>
                <span className="cc-route-tag">DROP</span>
                <p className="cc-route-city">{bk.trip.to.split(",")[0]}</p>
                <p className="cc-route-addr">{bk.trip.to}</p>
              </div>
            </div>
          </div>

          {/* ─── TRIP TIMING STRIP ───────────────────────────────── */}
          <div className="cc-timing-strip">
            <div className="cc-timing-item">
              <i className="bi bi-calendar-event" />
              <div>
                <span className="cc-timing-label">Pickup Date</span>
                <strong className="cc-timing-val">{bk.trip.pickupDate}</strong>
              </div>
            </div>
            <div className="cc-timing-divider" />
            <div className="cc-timing-item">
              <i className="bi bi-clock-fill" />
              <div>
                <span className="cc-timing-label">Pickup Time</span>
                <strong className="cc-timing-val">{bk.trip.pickupTime}</strong>
              </div>
            </div>
            <div className="cc-timing-divider" />
            <div className="cc-timing-item">
              <i className="bi bi-signpost-split" />
              <div>
                <span className="cc-timing-label">Trip Type</span>
                <strong className="cc-timing-val">{bk.trip.type}</strong>
              </div>
            </div>
            <div className="cc-timing-divider" />
            <div className="cc-timing-item">
              <i className="bi bi-person-fill" />
              <div>
                <span className="cc-timing-label">Passenger</span>
                <strong className="cc-timing-val">{bk.customer.name}</strong>
              </div>
            </div>
          </div>

          {/* ─── MAIN 2-COLUMN BODY ──────────────────────────────── */}
          <div className="cc-body-grid">

            {/* LEFT COL */}
            <div className="cc-left-col">

              {/* Cab & Driver Card */}
              <div className="cc-card">
                <h3 className="cc-card-title">
                  <i className="bi bi-car-front" /> Cab &amp; Driver Details
                </h3>

                <div className="cc-cab-row">
                  <div className="cc-cab-icon-wrap">
                    <i className="bi bi-car-front-fill cc-cab-icon" />
                  </div>
                  <div className="cc-cab-info">
                    <strong className="cc-cab-category">{bk.cab.category}</strong>
                    <p className="cc-cab-model">{bk.cab.model}</p>
                    <div className="cc-cab-specs">
                      <span><i className="bi bi-people" /> {bk.cab.seats} Seater</span>
                      <span><i className="bi bi-snow" /> {bk.cab.ac ? "AC" : "Non-AC"}</span>
                      <span><i className="bi bi-bag" /> {bk.cab.luggage}</span>
                    </div>
                  </div>
                </div>

                <div className="cc-driver-row">
                  <div className="cc-driver-avatar">
                    <i className="bi bi-person-circle" />
                  </div>
                  <div className="cc-driver-info">
                    <strong>{bk.driver.name}</strong>
                    <p><i className="bi bi-telephone-fill" /> {bk.driver.phone}</p>
                    <p>
                      <i className="bi bi-star-fill cc-star" /> {bk.driver.rating} · {bk.driver.trips} trips
                    </p>
                  </div>
                </div>

                {/* OTP BOX ─ most prominent element */}
                <div className="cc-otp-box">
                  <div className="cc-otp-label-row">
                    <i className="bi bi-lock-fill" />
                    <span>Start Trip OTP</span>
                  </div>
                  <div className="cc-otp-digits">
                    {bk.cab.startOtp.split("").map((d, i) => (
                      <span key={i} className="cc-otp-digit">{d}</span>
                    ))}
                  </div>
                  <p className="cc-otp-hint">Share this OTP with the driver to start your trip</p>
                </div>
              </div>

              {/* Customer Card */}
              <div className="cc-card">
                <h3 className="cc-card-title">
                  <i className="bi bi-person-badge" /> Passenger Details
                </h3>
                <div className="cc-info-grid">
                  <div className="cc-info-item">
                    <span className="cc-info-label">Name</span>
                    <span className="cc-info-val">{bk.customer.name}</span>
                  </div>
                  <div className="cc-info-item">
                    <span className="cc-info-label">Phone</span>
                    <span className="cc-info-val">{bk.customer.phone}</span>
                  </div>
                  <div className="cc-info-item cc-info-full">
                    <span className="cc-info-label">Email</span>
                    <span className="cc-info-val">{bk.customer.email}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COL */}
            <div className="cc-right-col">

              {/* Fare Breakdown */}
              <div className="cc-card">
                <h3 className="cc-card-title">
                  <i className="bi bi-receipt" /> Fare Summary
                </h3>

                <table className="cc-fare-table">
                  <tbody>
                    <tr>
                      <td>Base Fare</td>
                      <td className="cc-fare-amt">₹{bk.fare.baseFare.toLocaleString("en-IN")}</td>
                    </tr>
                    <tr>
                      <td>GST (5%)</td>
                      <td className="cc-fare-amt">₹{bk.fare.gst.toLocaleString("en-IN")}</td>
                    </tr>
                    <tr>
                      <td>Toll &amp; State Taxes</td>
                      <td className="cc-fare-amt">₹{bk.fare.toll.toLocaleString("en-IN")}</td>
                    </tr>
                    <tr>
                      <td>Driver Allowance</td>
                      <td className="cc-fare-amt">₹{bk.fare.driverAllowance.toLocaleString("en-IN")}</td>
                    </tr>
                    {bk.fare.discount > 0 && (
                      <tr className="cc-discount-row">
                        <td>Discount</td>
                        <td className="cc-fare-amt">- ₹{bk.fare.discount.toLocaleString("en-IN")}</td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot>
                    <tr className="cc-total-row">
                      <td><strong>Total Amount</strong></td>
                      <td className="cc-fare-amt"><strong>₹{bk.fare.total.toLocaleString("en-IN")}</strong></td>
                    </tr>
                    <tr className="cc-paid-row">
                      <td>Amount Paid ({bk.fare.paymentMode})</td>
                      <td className="cc-fare-amt cc-paid-green">₹{bk.fare.paid.toLocaleString("en-IN")}</td>
                    </tr>
                    <tr>
                      <td>Balance Due</td>
                      <td className="cc-fare-amt cc-zero">₹{bk.fare.balanceDue}</td>
                    </tr>
                  </tfoot>
                </table>

                <div className="cc-paid-stamp">
                  <i className="bi bi-check-circle-fill" /> PAID IN FULL
                </div>
              </div>

              {/* Inclusions / Exclusions */}
              <div className="cc-card cc-policy-card">
                <h3 className="cc-card-title">
                  <i className="bi bi-info-circle" /> What's Included
                </h3>
                <ul className="cc-policy-list cc-inc">
                  <li><i className="bi bi-check2-circle" /> Base fare up to {bk.trip.distance}</li>
                  <li><i className="bi bi-check2-circle" /> GST (5%) included</li>
                  <li><i className="bi bi-check2-circle" /> 1 driver night halt allowance</li>
                  <li><i className="bi bi-check2-circle" /> Toll &amp; parking charges (one-way)</li>
                </ul>

                <h3 className="cc-card-title cc-exc-title">
                  <i className="bi bi-x-circle" /> Not Included
                </h3>
                <ul className="cc-policy-list cc-exc">
                  <li><i className="bi bi-x-circle-fill" /> Extra KM beyond {bk.trip.distance} @ ₹14/km</li>
                  <li><i className="bi bi-x-circle-fill" /> Return toll (if applicable)</li>
                  <li><i className="bi bi-x-circle-fill" /> Passenger meals &amp; hotel stays</li>
                </ul>

                <h3 className="cc-card-title cc-cancel-title">
                  <i className="bi bi-arrow-counterclockwise" /> Cancellation Policy
                </h3>
                <ul className="cc-policy-list cc-cancel">
                  <li>Free cancellation up to <strong>24 hrs</strong> before pickup</li>
                  <li>50% charge if cancelled within 24–2 hrs</li>
                  <li>No refund for cancellations within 2 hrs</li>
                </ul>
              </div>

              {/* Guidelines */}
              <div className="cc-card cc-guidelines-card">
                <h3 className="cc-card-title">
                  <i className="bi bi-card-checklist" /> Driver &amp; Ride Guidelines
                </h3>
                <ul className="cc-policy-list">
                  <li>Driver waiting time is free for first <strong>30 min</strong></li>
                  <li>Max luggage: 2 medium bags per passenger</li>
                  <li>Carry a valid Govt. ID for verification</li>
                  <li>Do not share your OTP before the cab arrives</li>
                </ul>
              </div>
            </div>
          </div>

          {/* ─── FOOTER ──────────────────────────────────────────── */}
          <div className="cc-voucher-footer">
            <QrPlaceholder value={bk.bookingId} />
            <div className="cc-footer-text">
              <p className="cc-footer-thanks">
                🙏 Thank you for riding with <strong>YatraB2B</strong>!
              </p>
              <p className="cc-footer-note">
                This is a system-generated voucher and is valid without a signature.<br />
                For support, call <strong>1800-209-3090</strong> or email <strong>support@yatrab2b.com</strong>
              </p>
            </div>
            <div className="cc-footer-legal">
              <p>© {new Date().getFullYear()} YatraB2B Pvt. Ltd. All rights reserved.</p>
              <p>CIN: U62100DL2026PTC123456 &nbsp;|&nbsp; GST: 07AAACY1234F1Z5</p>
            </div>
          </div>

        </div>{/* /cc-voucher */}
      </div>{/* /cc-page-wrap */}
    </>
  );
}
