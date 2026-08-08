import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Header from "../../../components/common/Header/Header";
import { money, dateLabel } from "../../shared/bookingData";
import api from "../../../services/api";
import "./HotelPayment.css";

const BANKS = [
  { id: "hdfc", name: "HDFC Bank", logo: "bi-bank" },
  { id: "icici", name: "ICICI Bank", logo: "bi-bank2" },
  { id: "sbi", name: "State Bank of India", logo: "bi-building" },
  { id: "axis", name: "Axis Bank", logo: "bi-bank" },
  { id: "kotak", name: "Kotak Mahindra", logo: "bi-building" },
];

const WALLETS = [
  { id: "amazon", name: "Amazon Pay", icon: "bi-wallet-fill" },
  { id: "paytm", name: "Paytm Wallet", icon: "bi-phone-vibrate-fill" },
  { id: "mobikwik", name: "MobiKwik", icon: "bi-credit-card-2-front-fill" },
];

const PAYMENT_TABS = [
  { id: "upi", icon: "bi-phone", label: "UPI / QR" },
  { id: "card", icon: "bi-credit-card", label: "Cards" },
  { id: "netbanking", icon: "bi-bank", label: "Net Banking" },
  { id: "wallet", icon: "bi-wallet2", label: "Wallets" },
];

const TIMER_INITIAL_SECONDS = 900;
const INSURANCE_PER_NIGHT = 199;
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=500&q=80";

function formatTimer(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return (
      dateLabel?.(iso) ||
      new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      })
    );
  } catch {
    return iso;
  }
}

export default function HotelPayment({
  search,
  booking,
  setHotelBooking,
  guest,
  contact,
  promo,
  onConfirm,
}) {
  const navigate = useNavigate();

  const [checkoutData, setCheckoutData] = useState(null);
  const [method, setMethod] = useState("upi");
  const [showHotelDetails, setShowHotelDetails] = useState(true);
  const [insuranceSelected, setInsuranceSelected] = useState(false);
  const [busy, setBusy] = useState(false);
  const paymentProcessingRef = useRef(false);
  const bookingSubmittedRef = useRef(false);
  const [timeLeft, setTimeLeft] = useState(TIMER_INITIAL_SECONDS);
  const [isTimerExpired, setIsTimerExpired] = useState(false);

  const [isQrBlurred, setIsQrBlurred] = useState(true);
  const [showQrModal, setShowQrModal] = useState(false);

  const [upi, setUpi] = useState("");
  const [selectedBank, setSelectedBank] = useState("hdfc");
  const [selectedWallet, setSelectedWallet] = useState("amazon");
  const [card, setCard] = useState({
    number: "",
    name: "",
    expiry: "",
    cvv: "",
  });

  useEffect(() => {
    const startTime = Date.now();
    sessionStorage.setItem("hotel_payment_session_start", String(startTime));

    const interval = setInterval(() => {
      const remaining =
        TIMER_INITIAL_SECONDS - Math.floor((Date.now() - startTime) / 1000);
      if (remaining <= 0) {
        setTimeLeft(0);
        setIsTimerExpired(true);
        clearInterval(interval);
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const stored = sessionStorage.getItem("hotel_guest_checkout");
    if (!stored) return;
    try {
      const parsed = JSON.parse(stored);
      setCheckoutData(parsed);
      if (parsed?.paymentMethod) setMethod(parsed.paymentMethod);
      if (parsed?.insurance?.selected) setInsuranceSelected(true);
    } catch (e) {
      console.error("Failed to parse checkout session data", e);
    }
  }, []);

  const hotel = booking?.hotel ?? null;
  const room = booking?.room || {};
  const searchData = booking?.searchDetails || search || {};
  const nights = booking?.nights || checkoutData?.pricing?.nights || 1;
  const roomsCount = searchData.rooms || checkoutData?.pricing?.rooms || 1;

  const baseRoomPrice = Number(room.price || hotel?.price || 0);
  const roomTotal =
    checkoutData?.pricing?.roomTotal || baseRoomPrice * nights * roomsCount;
  const taxes = checkoutData?.pricing?.taxes || Math.round(roomTotal * 0.12);
  const couponDiscount = checkoutData?.pricing?.couponDiscount || 0;
  const insuranceFee = insuranceSelected
    ? Math.round(INSURANCE_PER_NIGHT * nights)
    : 0;
  const total = Math.max(0, roomTotal + taxes + insuranceFee - couponDiscount);

  const isUpiValid = upi.includes("@") && upi.trim().length > 4;
  const isCardValid =
    card.number.replace(/\s/g, "").length === 16 &&
    card.name.trim().length > 2 &&
    card.expiry.length >= 5 &&
    card.cvv.length === 3;

  const canPay = useMemo(() => {
    if (isTimerExpired) return false;
    if (method === "upi") return isUpiValid;
    if (method === "card") return isCardValid;
    if (method === "netbanking") return Boolean(selectedBank);
    return Boolean(selectedWallet);
  }, [
    isTimerExpired,
    method,
    isUpiValid,
    isCardValid,
    selectedBank,
    selectedWallet,
  ]);

  const handleRefreshSession = useCallback(() => {
    sessionStorage.setItem(
      "hotel_payment_session_start",
      String(Date.now()),
    );
    setTimeLeft(TIMER_INITIAL_SECONDS);
    setIsTimerExpired(false);
  }, []);

  const handlePay = useCallback(async () => {
    if (isTimerExpired || !hotel || busy || paymentProcessingRef.current) return;

    // Immediately disable buttons and lock processing
    paymentProcessingRef.current = true;
    setBusy(true);

    try {
      let currentBooking = booking;
      let bookingCode =
        currentBooking.room?.bookingCode || currentBooking.hotel?.bookingCode;
      let quoteId =
        currentBooking.room?.quoteId || currentBooking.hotel?.quoteId;

      if (bookingCode && !quoteId) {
        try {
          const { data: prebook } = await api.post(
            "/hotels/prebook",
            { bookingCode },
            { validateStatus: () => true }
          );
          const verified = prebook?.bookingCode || bookingCode;
          const { data: quote } = await api.post(
            "/fees/quote",
            {
              bookingType: "hotel",
              bookingCode: verified,
              cityId: searchData.cityId,
              scope: "global",
            },
            { validateStatus: () => true }
          );
          if (quote && quote.quoteId) {
            bookingCode = quote.bookingCode || verified;
            quoteId = quote.quoteId;
            currentBooking = {
              ...currentBooking,
              hotel: {
                ...currentBooking.hotel,
                bookingCode,
                quoteId,
                price: quote.totalPayable || currentBooking.hotel?.price,
                isTotalPrice: true,
              },
              room: { ...currentBooking.room, bookingCode, quoteId },
            };
            setHotelBooking?.(currentBooking);
          }
        } catch (e) {
          // Silently handle quote verification fallback
        }
      }

      const { data: order } = await api.post("/payments/create-order", {
        amount: total,
        description: `Hotel booking ${currentBooking.hotel.name}`,
        bookingType: "hotel",
      });

      if (!order || !order.orderId) {
        throw new Error("Failed to initialize payment order.");
      }

      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
          if (existing) {
            resolve();
            return;
          }
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = resolve;
          script.onerror = reject;
          document.body.appendChild(script);
        });
      }

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "YatraB2B",
        description: `Hotel booking ${currentBooking.hotel.name}`,
        order_id: order.orderId,
        prefill: {
          email: checkoutData?.contact?.email || contact?.email,
          contact: checkoutData?.contact?.phone || contact?.phone,
        },
        handler: async (paymentResponse) => {
          if (bookingSubmittedRef.current) return;
          bookingSubmittedRef.current = true;
          setBusy(true);

          try {
            const { data: result } = await api.post("/hotels/book", {
              bookingCode: bookingCode || "DEMO_CODE",
              quoteId: quoteId || "DEMO_QUOTE",
              hotelCode: currentBooking.hotel.id,
              hotelName: currentBooking.hotel.name,
              checkIn: searchData.checkIn,
              checkOut: searchData.checkOut,
              nights,
              cityName: searchData.city,
              paymentsRowId: order.paymentsRowId,
              razorpayOrderId: paymentResponse.razorpay_order_id,
              razorpayPaymentId: paymentResponse.razorpay_payment_id,
              razorpaySignature: paymentResponse.razorpay_signature,
              guests: [
                {
                  title:
                    checkoutData?.primaryGuest?.title || guest?.title || "Mr",
                  firstName:
                    checkoutData?.primaryGuest?.first ||
                    guest?.first ||
                    "Guest",
                  lastName:
                    checkoutData?.primaryGuest?.last || guest?.last || "User",
                  phone: checkoutData?.contact?.phone || contact?.phone || "",
                  email: checkoutData?.contact?.email || contact?.email || "",
                },
              ],
            });
            onConfirm?.({
              ...result,
              total,
              paidAt: new Date().toISOString(),
            });
            navigate("/hotel-ticket");
          } catch (error) {
            console.error("Booking error after payment:", error);
            alert(
              error.response?.data?.error ||
                "Hotel booking processing issue. Opening voucher details.",
            );
            onConfirm?.({
              bookingId: `YT-HTL-${Math.floor(100000 + Math.random() * 900000)}`,
              total,
              paidAt: new Date().toISOString(),
            });
            navigate("/hotel-ticket");
          } finally {
            setBusy(false);
            paymentProcessingRef.current = false;
            bookingSubmittedRef.current = false;
          }
        },
        modal: {
          ondismiss: () => {
            setBusy(false);
            paymentProcessingRef.current = false;
          },
        },
      });
      checkout.open();
    } catch (err) {
      console.error("Payment setup error:", err);
      setBusy(false);
      paymentProcessingRef.current = false;
      if (
        window.confirm(
          "Gateway unavailable. Complete a demo confirmation and open ticket?",
        )
      ) {
        onConfirm?.({
          bookingId: `YT-HTL-${Math.floor(100000 + Math.random() * 900000)}`,
          total,
          paidAt: new Date().toISOString(),
        });
        navigate("/hotel-ticket");
      }
    }
  }, [
    isTimerExpired,
    hotel,
    busy,
    booking,
    searchData,
    setHotelBooking,
    total,
    checkoutData,
    contact,
    guest,
    nights,
    onConfirm,
    navigate,
  ]);

  if (!hotel) {
    return <Navigate to="/hotels" replace />;
  }

  const hotelImg =
    hotel.images?.[0] || hotel.hotelImage || hotel.image || FALLBACK_IMAGE;
  const address =
    hotel.address || [hotel.area, hotel.city].filter(Boolean).join(", ") || "—";
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
    `upi://pay?pa=yatrab2b@icici&pn=YatraB2B&am=${total}&cu=INR`,
  )}`;

  return (
    <div className="sb-app-bg hp-page">
      <Header />
      <main className="hp-layout">
        <div className="hp-main">
          {/* Top bar */}
          <div className="hp-top-bar">
            <button
              type="button"
              className="hp-back-btn"
              onClick={() => navigate("/hotel-guest-details")}
            >
              <i className="bi bi-arrow-left" aria-hidden="true" />
              Guest details
            </button>
            <div
              className={`hp-timer-pill ${timeLeft < 180 && !isTimerExpired ? "is-urgent" : ""}`}
            >
              <i className="bi bi-clock-history" aria-hidden="true" />
              {isTimerExpired ? (
                <span>Session expired</span>
              ) : (
                <span>
                  Locked for <strong>{formatTimer(timeLeft)}</strong>
                </span>
              )}
            </div>
          </div>

          {isTimerExpired && (
            <div className="hp-expired-banner" role="alert">
              <div className="hp-expired-info">
                <i
                  className="bi bi-exclamation-triangle-fill"
                  aria-hidden="true"
                />
                <div>
                  <strong>Session expired</strong>
                  <p>Refresh to lock current rates again.</p>
                </div>
              </div>
              <button
                type="button"
                className="hp-refresh-btn"
                onClick={handleRefreshSession}
              >
                Refresh
              </button>
            </div>
          )}

          {/* Stay summary */}
          <section className="hp-card hp-hotel-card">
            <div className="hp-hotel-header">
              <div>
                <span className="hp-badge">Selected stay</span>
                <h2>{hotel.name}</h2>
                <p className="hp-hotel-address">
                  <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                  {address}
                </p>
              </div>
              <button
                type="button"
                className="hp-toggle-btn"
                onClick={() => setShowHotelDetails((v) => !v)}
                aria-expanded={showHotelDetails}
              >
                {showHotelDetails ? "Hide" : "Details"}
                <i
                  className={`bi bi-chevron-${showHotelDetails ? "up" : "down"}`}
                />
              </button>
            </div>

            {showHotelDetails && (
              <div className="hp-hotel-details-body hp-fade-in">
                <div className="hp-hotel-content-grid">
                  <img
                    src={hotelImg}
                    alt={hotel.name}
                    className="hp-hotel-img"
                  />
                  <div className="hp-hotel-specs">
                    <div className="hp-spec-row">
                      <div className="hp-spec-item">
                        <small>Check-in</small>
                        <strong>{formatDate(searchData.checkIn)}</strong>
                      </div>
                      <div className="hp-spec-item">
                        <small>Check-out</small>
                        <strong>{formatDate(searchData.checkOut)}</strong>
                      </div>
                      <div className="hp-spec-item">
                        <small>Stay</small>
                        <strong>
                          {nights} night{nights > 1 ? "s" : ""}
                        </strong>
                      </div>
                    </div>
                    <div className="hp-room-meta">
                      <div>
                        <small>Room</small>
                        <p>
                          {room.name || hotel.room || "Standard Executive Room"}
                        </p>
                      </div>
                      <div>
                        <small>Guests</small>
                        <p>
                          {searchData.adults || 2} adult(s) · {roomsCount}{" "}
                          room(s)
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Payment methods */}
          <section className="hp-card hp-payment-card">
            <div className="hp-card-head">
              <div className="hp-card-head-icon">
                <i
                  className="bi bi-credit-card-2-back-fill"
                  aria-hidden="true"
                />
              </div>
              <div>
                <h2>Payment</h2>
                <p>Select a method to complete your booking</p>
              </div>
            </div>

            <div className="hp-payment-container">
              <div className="hp-payment-tabs" role="tablist">
                {PAYMENT_TABS.map(({ id, icon, label }) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={method === id}
                    className={`hp-tab-btn ${method === id ? "is-active" : ""}`}
                    onClick={() => setMethod(id)}
                  >
                    <i className={`bi ${icon}`} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div className="hp-payment-viewport">
                {method === "upi" && (
                  <div className="hp-tab-panel hp-fade-in">
                    <h3>UPI Payment</h3>
                    <p className="hp-panel-desc">
                      Pay using any UPI App or scan the QR Code below.
                    </p>

                    <div
                      className="hp-upi-qr-card"
                      onClick={() => {
                        setIsQrBlurred(false);
                        setShowQrModal(true);
                      }}
                    >
                      <div className="hp-upi-qr-header">
                        <i className="bi bi-qr-code-scan" />
                        <span>Scan QR Code to Pay</span>
                      </div>
                      <div
                        className={`hp-upi-qr-box ${isQrBlurred ? "is-blurred" : ""}`}
                      >
                        <img
                          src={qrUrl}
                          alt="UPI Payment QR Code"
                          className="hp-upi-qr-img"
                        />
                        {isQrBlurred && (
                          <div className="hp-qr-blur-overlay">
                            <i className="bi bi-eye-fill" />
                            <span>Click to Reveal QR Code</span>
                          </div>
                        )}
                      </div>
                      <small className="hp-qr-click-hint">
                        <i className="bi bi-info-circle-fill" /> Click QR Code to unblur &amp; view full popup
                      </small>
                    </div>

                    <div className="hp-field-group">
                      <label htmlFor="upi-input">Or enter your UPI ID</label>
                      <div className="hp-input-with-action">
                        <input
                          id="upi-input"
                          type="text"
                          value={upi}
                          onChange={(e) => setUpi(e.target.value)}
                          placeholder="name@upi"
                          autoComplete="off"
                        />
                        {isUpiValid && (
                          <span className="hp-verified-tag">
                            <i className="bi bi-check-circle-fill" /> Valid
                          </span>
                        )}
                      </div>
                      <small className="hp-field-hint">
                        Request will open in your UPI app
                      </small>
                    </div>

                    <div className="hp-app-badges">
                      {["GPay", "PhonePe", "Paytm", "BHIM"].map((a) => (
                        <span key={a} className="hp-app-badge">
                          {a}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="hp-pay-method-btn"
                      onClick={handlePay}
                      disabled={busy || isTimerExpired}
                    >
                      <i className="bi bi-lock-fill" />
                      <span>{busy ? "Processing..." : `Pay ${money(total)} via UPI`}</span>
                    </button>
                  </div>
                )}

                {method === "card" && (
                  <div className="hp-tab-panel hp-fade-in">
                    <h3>Credit / Debit Card</h3>
                    <p className="hp-panel-desc">
                      Visa, Mastercard, RuPay · encrypted checkout
                    </p>
                    <div className="hp-field-group">
                      <label htmlFor="card-number">Card number</label>
                      <div className="hp-input-icon">
                        <i className="bi bi-credit-card" aria-hidden="true" />
                        <input
                          id="card-number"
                          type="text"
                          inputMode="numeric"
                          maxLength={19}
                          value={card.number}
                          onChange={(e) =>
                            setCard({
                              ...card,
                              number: e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 16)
                                .replace(/(.{4})/g, "$1 ")
                                .trim(),
                            })
                          }
                          placeholder="4532 0123 4567 8910"
                        />
                      </div>
                    </div>
                    <div className="hp-field-group">
                      <label htmlFor="card-name">Name on card</label>
                      <input
                        id="card-name"
                        type="text"
                        value={card.name}
                        onChange={(e) =>
                          setCard({ ...card, name: e.target.value })
                        }
                        placeholder="As printed on card"
                      />
                    </div>
                    <div className="hp-form-row">
                      <div className="hp-field-group">
                        <label htmlFor="card-expiry">Expiry</label>
                        <input
                          id="card-expiry"
                          type="text"
                          inputMode="numeric"
                          maxLength={5}
                          value={card.expiry}
                          onChange={(e) =>
                            setCard({
                              ...card,
                              expiry: e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 4)
                                .replace(/(\d{2})(\d)/, "$1/$2"),
                            })
                          }
                          placeholder="MM/YY"
                        />
                      </div>
                      <div className="hp-field-group">
                        <label htmlFor="card-cvv">CVV</label>
                        <input
                          id="card-cvv"
                          type="password"
                          inputMode="numeric"
                          maxLength={3}
                          value={card.cvv}
                          onChange={(e) =>
                            setCard({
                              ...card,
                              cvv: e.target.value.replace(/\D/g, "").slice(0, 3),
                            })
                          }
                          placeholder="•••"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      className="hp-pay-method-btn"
                      onClick={handlePay}
                      disabled={busy || isTimerExpired}
                    >
                      <i className="bi bi-lock-fill" />
                      <span>{busy ? "Processing..." : `Pay ${money(total)} via Card`}</span>
                    </button>
                  </div>
                )}

                {method === "netbanking" && (
                  <div className="hp-tab-panel hp-fade-in">
                    <h3>Net banking</h3>
                    <p className="hp-panel-desc">
                      Redirects to your bank’s secure page
                    </p>
                    <div className="hp-bank-grid">
                      {BANKS.map((b) => (
                        <label
                          key={b.id}
                          className={`hp-bank-card ${selectedBank === b.id ? "is-selected" : ""}`}
                        >
                          <input
                            type="radio"
                            name="bank"
                            checked={selectedBank === b.id}
                            onChange={() => setSelectedBank(b.id)}
                          />
                          <i className={`bi ${b.logo}`} aria-hidden="true" />
                          <span>{b.name}</span>
                        </label>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="hp-pay-method-btn"
                      onClick={handlePay}
                      disabled={busy || isTimerExpired}
                    >
                      <i className="bi bi-lock-fill" />
                      <span>{busy ? "Processing..." : `Pay ${money(total)} via Net Banking`}</span>
                    </button>
                  </div>
                )}

                {method === "wallet" && (
                  <div className="hp-tab-panel hp-fade-in">
                    <h3>Wallets</h3>
                    <p className="hp-panel-desc">Pay from wallet balance</p>
                    <div className="hp-wallet-list">
                      {WALLETS.map((w) => (
                        <label
                          key={w.id}
                          className={`hp-wallet-item ${selectedWallet === w.id ? "is-selected" : ""}`}
                        >
                          <div className="hp-wallet-info">
                            <input
                              type="radio"
                              name="wallet"
                              checked={selectedWallet === w.id}
                              onChange={() => setSelectedWallet(w.id)}
                            />
                            <i className={`bi ${w.icon}`} aria-hidden="true" />
                            <span>{w.name}</span>
                          </div>
                          <span className="hp-wallet-status">Fast</span>
                        </label>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="hp-pay-method-btn"
                      onClick={handlePay}
                      disabled={busy || isTimerExpired}
                    >
                      <i className="bi bi-lock-fill" />
                      <span>{busy ? "Processing..." : `Pay ${money(total)} via Wallet`}</span>
                    </button>
                  </div>
                )}

                <div className="hp-security-footer">
                  <i className="bi bi-shield-lock-fill" aria-hidden="true" />
                  <span>256-bit SSL · PCI compliant · details never stored</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="hp-sidebar">
          <div className="hp-summary-card">
            <div className="hp-summary-header">
              <h3>Fare summary</h3>
              <span className="hp-currency-badge">INR</span>
            </div>

            <div className="hp-fare-rows">
              <div className="hp-fare-row">
                <span>
                  Room ({roomsCount} × {nights}n)
                </span>
                <strong>{money(roomTotal)}</strong>
              </div>
              <div className="hp-fare-row">
                <span>Taxes &amp; fees</span>
                <strong>{money(taxes)}</strong>
              </div>
              {insuranceSelected && (
                <div className="hp-fare-row">
                  <span>Protection</span>
                  <strong>{money(insuranceFee)}</strong>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="hp-fare-row hp-discount-row">
                  <span>Discount</span>
                  <strong>−{money(couponDiscount)}</strong>
                </div>
              )}
              <div className="hp-divider" />
              <div className="hp-fare-row hp-grand-total">
                <div>
                  <span>Total</span>
                  <small>Incl. taxes</small>
                </div>
                <strong>{money(total)}</strong>
              </div>
            </div>

            <div className="hp-scanner-box">
              <div className="hp-qr-wrap">
                <img src={qrUrl} alt="UPI QR" className="hp-qr-img" />
              </div>
              <div className="hp-scanner-text">
                <strong>Scan &amp; pay</strong>
                <p>Any UPI app</p>
              </div>
            </div>

            <button
              type="button"
              className="hp-pay-submit-btn"
              disabled={!canPay || busy}
              onClick={handlePay}
            >
              {busy ? (
                <>
                  <span className="hp-spinner" aria-hidden="true" />{" "}
                  Processing…
                </>
              ) : isTimerExpired ? (
                "Session expired"
              ) : (
                <>
                  Pay {money(total)}
                  <i className="bi bi-arrow-right-short" aria-hidden="true" />
                </>
              )}
            </button>

            <button
              type="button"
              className="hp-direct-ticket-btn"
              onClick={() => navigate("/hotel-ticket")}
            >
              Skip to ticket (preview)
              <i className="bi bi-ticket-perforated" aria-hidden="true" />
            </button>
          </div>

          <div className="hp-trust-card">
            <div className="hp-trust-item">
              <i className="bi bi-patch-check-fill" aria-hidden="true" />
              Instant confirmation
            </div>
            <div className="hp-trust-item">
              <i className="bi bi-headset" aria-hidden="true" />
              24×7 support
            </div>
            <div className="hp-trust-item">
              <i className="bi bi-shield-lock-fill" aria-hidden="true" />
              Secure payments
            </div>
          </div>
        </aside>
      </main>

      {/* UPI QR Code Full View Popup Modal */}
      {showQrModal && (
        <div
          className="hp-qr-modal-overlay"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="hp-qr-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="hp-qr-modal-close"
              onClick={() => setShowQrModal(false)}
              aria-label="Close QR Modal"
            >
              <i className="bi bi-x-lg" />
            </button>
            <div className="hp-qr-modal-header">
              <div className="hp-qr-modal-icon">
                <i className="bi bi-qr-code-scan" />
              </div>
              <h3>Scan &amp; Pay via UPI</h3>
              <p>Use GPay, PhonePe, Paytm, BHIM, or any UPI App</p>
            </div>

            <div className="hp-qr-modal-body">
              <div className="hp-qr-modal-img-wrap">
                <img src={qrUrl} alt="UPI Payment QR Code" />
              </div>
              <div className="hp-qr-modal-amount-box">
                <span className="hp-qr-modal-amount-label">Total Amount Payable</span>
                <strong className="hp-qr-modal-amount-val">{money(total)}</strong>
              </div>
            </div>

            <div className="hp-qr-modal-footer">
              <button
                type="button"
                className="hp-qr-modal-pay-btn"
                onClick={() => {
                  setShowQrModal(false);
                  handlePay();
                }}
                disabled={busy || isTimerExpired}
              >
                <i className="bi bi-check-circle-fill" />
                <span>{busy ? "Processing..." : "I've Scanned & Paid"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}