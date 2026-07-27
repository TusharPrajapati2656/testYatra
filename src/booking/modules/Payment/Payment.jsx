import { useState, useMemo } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  getTripMultiplier,
  money,
  FLIGHT_STEPS,
} from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";
import api from "../../../services/api";
import "./Payment.css";

export default function Payment({
  search,
  booking,
  insurance,
  promo,
  selectedSeats,
  contact,       
  travellers,
  quoteId,
  selectedAddons,
  onConfirm,
}) {
  const navigate = useNavigate();

  const effectiveBooking = useMemo(() => {
    if (booking?.flight) return booking;
    try {
      const stored = sessionStorage.getItem("yt_flight_booking");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.flight) return parsed;
      }
    } catch {}
    return booking;
  }, [booking]);

  const [method, setMethod] = useState("upi");
  const [busy, setBusy] = useState(false);
  const [upi, setUpi] = useState("");
  const [card, setCard] = useState({
    number: "",
    name: "",
    expiry: "",
    cvv: "",
  });
  if (!effectiveBooking.flight) return <Navigate to="/flights" replace />;
  const tripMultiplier = getTripMultiplier(search);
  const seatCost = selectedSeats.reduce(
    (sum, seat) => sum + (seat.price || 0),
    0,
  );
  const base =
      quoteId?.totalPayable ?? (((effectiveBooking.flight.price || 0) + (effectiveBooking.fare?.extra || 0)) * search.adults * tripMultiplier),
    total =
      base +
      899 * search.adults * tripMultiplier +
      349 * tripMultiplier +
      (insurance ? 249 * search.adults : 0) -
      (promo ? 500 : 0) +
      seatCost;
  const canPay =
    method === "upi"
      ? upi.includes("@")
      : method === "card"
        ? card.number.replace(/\s/g, "").length === 16 &&
          card.name &&
          card.expiry.length >= 5 &&
          card.cvv.length === 3
        : true;

  const pay = async () => {
    setBusy(true);
    try {
      const { data: order } = await api.post("/api/payments/create-order", {
        amount: total,
        description: `Flight booking ${search.from} to ${search.to}`,
        bookingType: "flight",
        flightId: effectiveBooking.flight.resultIndex,
      });
      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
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
        description: `Flight ${search.from} to ${search.to}`,
        order_id: order.orderId,
        prefill: { email: contact.email, contact: contact.phone },
        handler: async (paymentResponse) => {
          try {
            const formattedPassengers = (travellers || []).map((p, idx) => ({
              Title: p.title || (p.gender === "Female" ? "Ms" : "Mr"),
              FirstName: (p.first || p.firstName || `Passenger${idx + 1}`).trim(),
              LastName: (p.last || p.lastName || "Traveler").trim(),
              PaxType: idx < (search.adults || 1) ? 1 : idx < ((search.adults || 1) + (search.children || 0)) ? 2 : 3,
              DateOfBirth: p.dateOfBirth ? (p.dateOfBirth.includes("T") ? p.dateOfBirth : `${p.dateOfBirth}T00:00:00`) : "1990-01-01T00:00:00",
              Gender: p.gender === "Female" || ["Mrs", "Ms", "Miss"].includes(p.title) ? 2 : 1,
              Nationality: p.nationality === "India" || !p.nationality ? "IN" : p.nationality,
              ContactNo: idx === 0 ? contact.phone : undefined,
              Email: idx === 0 ? contact.email : undefined,
              IsLeadPax: idx === 0,
              AddressLine1: "India",
            }));
            const { data: bookingResponse } = await api.post("/api/bookings", {
              bookingType: "flight",
              passengers: formattedPassengers,
              contactEmail: contact.email,
              contactPhone: contact.phone,
              flightId: effectiveBooking.flight.resultIndex,
              returnFlightId: effectiveBooking.flight.returnResultIndex,
              quoteId: quoteId?.quoteId,
              returnQuoteId: quoteId?.returnQuoteId,
              seatDynamic: selectedSeats.map((seat) => seat.raw || seat),
              mealDynamic: (selectedAddons?.meals || []).filter((meal) => meal.raw).map((meal) => meal.raw),
              baggage: selectedAddons?.baggage ? [selectedAddons.baggage.raw || selectedAddons.baggage] : [],
              from: search.from,
              to: search.to,
              date: search.departure,
              returnDate: search.returnDate,
              adults: String(search.adults),
              children: String(search.children),
              infants: String(search.infants),
              class: search.cabin,
              paymentsRowId: order.paymentsRowId,
              razorpayOrderId: paymentResponse.razorpay_order_id,
              razorpayPaymentId: paymentResponse.razorpay_payment_id,
              razorpaySignature: paymentResponse.razorpay_signature,
            });
            onConfirm(bookingResponse);
            navigate("/ticket");
          } catch (error) {
            alert(error.response?.data?.error || "Booking could not be completed after payment.");
          } finally {
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      checkout.open();
    } catch (error) {
      setBusy(false);
      alert(error.response?.data?.error || error.message || "Payment could not be started.");
    }
  };
  // const pay = async () => {
  //   setBusy(true);
  //   try {
  //     const { data: order } = await api.post("/api/payments/create-order", {
  //       amount: quoteId.totalPayable,
  //       description: `Flight booking ${search.from} → ${search.to}`,
  //       bookingType: "flight",
  //       flightId: booking.flight.resultIndex,
  //     });

  //     const rzp = new window.Razorpay({
  //       key: order.keyId,
  //       amount: order.amount,
  //       order_id: order.orderId,
  //       handler: async (response) => {
  //         const { data: bookingRes } = await api.post("/api/bookings", {
  //           bookingType: "flight",
  //           passengers: travellers,
  //           contactEmail: contact.email,
  //           contactPhone: contact.phone,
  //           flightId: booking.flight.resultIndex,
  //           quoteId: quoteId.quoteId,
  //           from: search.from,
  //           to: search.to,
  //           date: search.departure,
  //           returnDate: search.returnDate,
  //           adults: String(search.adults),
  //           children: String(search.children),
  //           infants: String(search.infants),
  //           class: search.cabin,
  //           paymentsRowId: order.paymentsRowId,
  //           razorpayOrderId: response.razorpay_order_id,
  //           razorpayPaymentId: response.razorpay_payment_id,
  //           razorpaySignature: response.razorpay_signature,
  //         });
  //         onConfirm(bookingRes);
  //         navigate("/ticket");
  //         setBusy(false);
  //       },
  //       modal: { ondismiss: () => setBusy(false) },
  //     });
  //     rzp.open();
  //   } catch (e) {
  //     setBusy(false);
  //   }
  // };







  return (
    <div className="sb-app-bg">
      <Header />
      <Stepper steps={FLIGHT_STEPS} currentStep={3} />
      <main className="sb-checkout">
        <div className="sb-checkout-main">
          <button className="sb-back-link" onClick={() => navigate("/seats")}>
            <i className="bi bi-arrow-left" /> Back to seat selection
          </button>
          <h1>Choose payment method</h1>
          <p>All transactions are secure and encrypted.</p>
          <section className="sb-payment-card">
            <div className="sb-payment-tabs">
              {[
                ["upi", "bi-phone", "UPI"],
                ["card", "bi-credit-card", "Credit / Debit Card"],
                ["netbanking", "bi-bank", "Net banking"],
              ].map((m) => (
                <button
                  key={m[0]}
                  className={method === m[0] ? "active" : ""}
                  onClick={() => setMethod(m[0])}
                >
                  <i className={`bi ${m[1]}`} />
                  <span>{m[2]}</span>
                </button>
              ))}
            </div>
            <div className="sb-payment-form">
              {method === "upi" && (
                <>
                  <h2>Pay using UPI</h2>
                  <p>Enter your UPI ID to receive a payment request.</p>
                  <label>
                    UPI ID
                    <div className="sb-upi">
                      <input
                        value={upi}
                        onChange={(e) => setUpi(e.target.value)}
                        placeholder="name@bank"
                      />
                      <i className="bi bi-patch-check-fill" />
                    </div>
                  </label>
                  <div className="sb-upi-apps">
                    <span>Or pay with</span>
                    <button>G Pay</button>
                    <button>PhonePe</button>
                    <button>Paytm</button>
                  </div>
                </>
              )}
              {method === "card" && (
                <>
                  <h2>Card details</h2>
                  <div className="sb-card-fields">
                    <label>
                      Card number
                      <input
                        maxLength="19"
                        value={card.number}
                        onChange={(e) =>
                          setCard({
                            ...card,
                            number: e.target.value
                              .replace(/\D/g, "")
                              .replace(/(.{4})/g, "$1 ")
                              .trim(),
                          })
                        }
                        placeholder="1234 5678 9012 3456"
                      />
                    </label>
                    <label>
                      Name on card
                      <input
                        value={card.name}
                        onChange={(e) =>
                          setCard({ ...card, name: e.target.value })
                        }
                        placeholder="Full name"
                      />
                    </label>
                    <div>
                      <label>
                        Expiry
                        <input
                          maxLength="5"
                          value={card.expiry}
                          onChange={(e) =>
                            setCard({ ...card, expiry: e.target.value })
                          }
                          placeholder="MM/YY"
                        />
                      </label>
                      <label>
                        CVV
                        <input
                          type="password"
                          maxLength="3"
                          value={card.cvv}
                          onChange={(e) =>
                            setCard({
                              ...card,
                              cvv: e.target.value.replace(/\D/g, ""),
                            })
                          }
                          placeholder="•••"
                        />
                      </label>
                    </div>
                  </div>
                </>
              )}
              {method === "netbanking" && (
                <>
                  <h2>Select your bank</h2>
                  <div className="sb-banks">
                    {[
                      "HDFC Bank",
                      "ICICI Bank",
                      "State Bank of India",
                      "Axis Bank",
                    ].map((b) => (
                      <label key={b}>
                        <input
                          type="radio"
                          name="bank"
                          defaultChecked={b === "HDFC Bank"}
                        />
                        <span>{b}</span>
                      </label>
                    ))}
                  </div>
                </>
              )}
              <div className="sb-payment-security">
                <i className="bi bi-lock-fill" /> Your payment information is
                never stored on our servers.
              </div>
            </div>
          </section>
        </div>
        <div className="sb-checkout-side">
          <PriceSummary
            type="flight"
            search={search}
            booking={booking}
            insurance={insurance}
            promo={promo}
            seatCost={seatCost}
          />
          <button
            className="sb-primary sb-pay-continue"
            disabled={busy}
            onClick={() => {
              if (!canPay) {
                if (method === "upi") alert("Please enter a valid UPI ID (e.g. username@upi).");
                else if (method === "card") alert("Please complete all card details (16-digit card number, holder name, MM/YY expiry, 3-digit CVV).");
                return;
              }
              pay();
            }}
          >
            {busy ? (
              <>
                <span className="sb-spinner" /> Processing payment...
              </>
            ) : (
              <>
                Pay {money(total)} securely <i className="bi bi-lock-fill" />
              </>
            )}
          </button>
          <div className="sb-accepted">
            <span>We accept</span>
            <b>VISA</b>
            <b>RuPay</b>
            <b>UPI</b>
          </div>
        </div>
      </main>
    </div>
  );
}
