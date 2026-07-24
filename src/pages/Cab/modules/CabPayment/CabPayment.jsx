import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import api from "../../../../services/api";
import {
  getCabFareBreakup,
  money,
  paymentMethods,
} from "../../shared/cabData";
import "./CabPayment.css";

export default function CabPayment({ cabSearch, cabBooking, rider, promo, onConfirm }) {
  const navigate = useNavigate();
  
  // State management
  const [method, setMethod] = useState("upi");
  const [agree, setAgree] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form values state
  const [formData, setFormData] = useState({
    upiId: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  // Validation state
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const fare = cabBooking?.fare || getCabFareBreakup(cabBooking?.cab);
  const payable = fare.total - (promo ? 100 : 0);

  // Dynamic input formatting & validation rules
  useEffect(() => {
    validateForm();
  }, [formData, method]);

  const validateForm = () => {
    let newErrors = {};
    
    if (method === "upi") {
      const upiRegex = /^[\w.-]+@[\w.-]+$/;
      if (!formData.upiId) newErrors.upiId = "UPI ID is required";
      else if (!upiRegex.test(formData.upiId)) newErrors.upiId = "Invalid UPI format (e.g., name@bank)";
    }
    
    if (method === "card") {
      const cardClean = formData.cardNumber.replace(/\s+/g, "");
      if (!formData.cardNumber) newErrors.cardNumber = "Card number is required";
      else if (cardClean.length !== 16) newErrors.cardNumber = "Must be a 16-digit number";

      if (!formData.expiry) newErrors.expiry = "Required";
      else if (!/^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(formData.expiry)) newErrors.expiry = "Use MM/YY";

      if (!formData.cvv) newErrors.cvv = "Required";
      else if (formData.cvv.length !== 3) newErrors.cvv = "Must be 3 digits";
    }

    setErrors(newErrors);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let formattedValue = value;

    // Apply native masks for inputs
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

    setFormData(prev => ({ ...prev, [name]: formattedValue }));
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const isFormValid = () => {
    if (!agree) return false;
    if (method === "upi") return !errors.upiId && formData.upiId;
    if (method === "card") return !errors.cardNumber && !errors.expiry && !errors.cvv && formData.cardNumber;
    return true; // NetBanking / Wallet simulated placeholders
  };

  const payNow = async (e) => {
    e.preventDefault();
    if (!isFormValid() || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const locationCoordinates = {
        "New Delhi Railway Station": { latitude: 28.6427, longitude: 77.2195 },
        "Indira Gandhi International Airport": { latitude: 28.5562, longitude: 77.1000 },
        "Connaught Place": { latitude: 28.6315, longitude: 77.2167 },
        "Gurugram Cyber Hub": { latitude: 28.4946, longitude: 77.0888 },
        "Noida Sector 62": { latitude: 28.6271, longitude: 77.3725 },
      };
      const pickup = cabSearch?.pickup || "New Delhi Railway Station";
      const drop = cabSearch?.drop || "Indira Gandhi International Airport";
      const routes = cabBooking?.backendRequest?.routes || [{ source: { address: pickup, coordinates: locationCoordinates[pickup] || { latitude: 28.6139, longitude: 77.2090 } }, destination: { address: drop, coordinates: locationCoordinates[drop] || { latitude: 28.5562, longitude: 77.1000 } }, startDate: cabSearch?.pickupDate || new Date().toISOString().slice(0, 10), startTime: `${cabSearch?.pickupTime || "09:30"}:00` }];
      const quoteId = cabBooking?.cab?.feeQuote?.quoteId || cabBooking?.cab?.feeQuote?.id;
      if (!quoteId) throw new Error("Cab fare quote expired. Please search again.");
      const { data: order } = await api.post("/api/payments/create-order", { amount: payable, description: "Cab booking", bookingType: "cab" });
      if (!window.Razorpay) await new Promise((resolve, reject) => { const script = document.createElement("script"); script.src = "https://checkout.razorpay.com/v1/checkout.js"; script.onload = resolve; script.onerror = reject; document.body.appendChild(script); });
      const checkout = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency || "INR", name: "YatraB2B", order_id: order.orderId,
        handler: async (payment) => {
          try {
            const { data: result } = await api.post("/api/cabs/hold", { tripType: cabBooking?.backendRequest?.tripType || (cabSearch?.tripType === "airport" ? 4 : cabSearch?.tripType === "round-trip" ? 2 : 1), cabType: cabBooking.cab.backendRate?.cabType || cabBooking.cab.id, routes, quoteId, paymentsRowId: order.paymentsRowId, razorpayOrderId: payment.razorpay_order_id, razorpayPaymentId: payment.razorpay_payment_id, razorpaySignature: payment.razorpay_signature, traveller: { firstName: rider?.name?.split(" ")[0] || "Guest", lastName: rider?.name?.split(" ").slice(1).join(" ") || "Traveller", primaryContact: { number: rider?.phone || "" }, email: rider?.email || "" } });
            onConfirm?.({ ...result, method, amount: payable }); navigate("/cab/success");
          } catch (error) { alert(error.response?.data?.error || error.message); } finally { setIsSubmitting(false); }
        }, modal: { ondismiss: () => setIsSubmitting(false) },
      });
      checkout.open();
    } catch (error) { setIsSubmitting(false); alert(error.response?.data?.error || error.message); }
  };

  return (
    <>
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
          
          <div className="cab-payment-security" role="alert">
            <div className="cab-payment-security__icon">
              <i className="bi bi-shield-lock-fill"></i>
            </div>
            <div>
              <h4>100% Secure Payments</h4>
              <p>SSL encrypted transactions powered by trusted payment gateways.</p>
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
              {method === "upi" && (
                <div className={`cab-payment-field ${touched.upiId && errors.upiId ? "has-error" : touched.upiId ? "is-valid" : ""}`}>
                  <label htmlFor="upiId">UPI ID</label>
                  <div className="input-input-container">
                    <input
                      id="upiId"
                      name="upiId"
                      type="text"
                      placeholder="yourname@upi"
                      value={formData.upiId}
                      onChange={handleInputChange}
                      onBlur={() => handleBlur("upiId")}
                    />
                    {touched.upiId && !errors.upiId && <i className="bi bi-check-circle-fill success-icon"></i>}
                  </div>
                  {touched.upiId && errors.upiId && <span className="error-message">{errors.upiId}</span>}
                </div>
              )}

              {method === "card" && (
                <div className="animated-fade-in">
                  <div className={`cab-payment-field ${touched.cardNumber && errors.cardNumber ? "has-error" : touched.cardNumber ? "is-valid" : ""}`}>
                    <label htmlFor="cardNumber">Card Number</label>
                    <div className="input-input-container">
                      <input
                        id="cardNumber"
                        name="cardNumber"
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        value={formData.cardNumber}
                        onChange={handleInputChange}
                        onBlur={() => handleBlur("cardNumber")}
                      />
                      {touched.cardNumber && !errors.cardNumber && <i className="bi bi-check-circle-fill success-icon"></i>}
                    </div>
                    {touched.cardNumber && errors.cardNumber && <span className="error-message">{errors.cardNumber}</span>}
                  </div>

                  <div className="cab-payment-grid">
                    <div className={`cab-payment-field ${touched.expiry && errors.expiry ? "has-error" : touched.expiry ? "is-valid" : ""}`}>
                      <label htmlFor="expiry">Expiry</label>
                      <input
                        id="expiry"
                        name="expiry"
                        type="text"
                        placeholder="MM/YY"
                        value={formData.expiry}
                        onChange={handleInputChange}
                        onBlur={() => handleBlur("expiry")}
                      />
                      {touched.expiry && errors.expiry && <span className="error-message">{errors.expiry}</span>}
                    </div>

                    <div className={`cab-payment-field ${touched.cvv && errors.cvv ? "has-error" : touched.cvv ? "is-valid" : ""}`}>
                      <label htmlFor="cvv">CVV</label>
                      <input
                        id="cvv"
                        name="cvv"
                        type="password"
                        placeholder="123"
                        value={formData.cvv}
                        onChange={handleInputChange}
                        onBlur={() => handleBlur("cvv")}
                      />
                      {touched.cvv && errors.cvv && <span className="error-message">{errors.cvv}</span>}
                    </div>
                  </div>
                </div>
              )}

              {method !== "upi" && method !== "card" && (
                <div className="cab-payment-placeholder animated-fade-in">
                  <i className="bi bi-bank statement-icon"></i>
                  <p>
                    You will be redirected to institutional login securely to continue using{" "}
                    <strong>
                      {paymentMethods.find((m) => m.key === method)?.label}
                    </strong>
                    .
                  </p>
                </div>
              )}
            </div>

            {/* Terms and Conditions */}
            <div className="cab-payment-terms">
              <input
                id="cab-tnc"
                type="checkbox"
                checked={agree}
                onChange={() => setAgree((value) => !value)}
              />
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
              {cabBooking?.cab?.image && <img src={cabBooking.cab.image} alt={cabBooking.cab.name || "Cab"} />}
            </div>
            <div>
              <h4>{cabBooking?.cab?.type || ""}</h4>
              <p>
                {cabBooking?.cab?.model || ""} {cabBooking?.cab?.eta ? `• ETA ${cabBooking.cab.eta}` : ""}
              </p>
            </div>
          </div>

          <div className="cab-payment-price">
            <div>
              <span>Cab Fare</span>
              <strong>{money(fare.base)}</strong>
            </div>
            <div>
              <span>Taxes & Fees</span>
              <strong>{money(fare.taxes + fare.convenience)}</strong>
            </div>
            <div>
              <span>Promo Discount</span>
              <strong className="green">{promo ? "- ₹100" : "₹0"}</strong>
            </div>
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
              <>
                <span className="spinner"></span>
                Processing Payment...
              </>
            ) : (
              <>
                <i className="bi bi-shield-check-fill margin-r"></i>
                Pay {money(payable)}
              </>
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
