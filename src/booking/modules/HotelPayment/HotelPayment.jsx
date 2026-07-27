import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { money, HOTEL_STEPS } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";
import api from "../../../services/api";
import "./HotelPayment.css";

export default function HotelPayment({ search, booking, setHotelBooking, guest, contact, promo, onConfirm }) {
  const navigate = useNavigate();
  const [method, setMethod] = useState("upi");
  const [busy, setBusy] = useState(false);
  const [upi, setUpi] = useState("");
  const [card, setCard] = useState({
    number: "",
    name: "",
    expiry: "",
    cvv: "",
  });
  if (!booking.hotel) return <Navigate to="/hotel-search-results" replace />;
  const quotedTotal = booking.hotel.isTotalPrice
    ? Number(booking.hotel.price || 0)
    : Number(booking.hotel.price || 0) * (booking.nights || 1) * search.rooms;
  let total = Math.max(0, quotedTotal);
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
    let currentBooking = booking;
    let bookingCode = currentBooking.room?.bookingCode || currentBooking.hotel.bookingCode;
    let quoteId = currentBooking.room?.quoteId || currentBooking.hotel.quoteId;
    if (bookingCode && !quoteId) {
      const { data: prebook } = await api.post("/api/hotels/prebook", { bookingCode });
      const verifiedBookingCode = prebook.bookingCode || bookingCode;
      const { data: quote } = await api.post("/api/fees/quote", {
        bookingType: "hotel",
        bookingCode: verifiedBookingCode,
        cityId: search.cityId,
        scope: "global",
      });
      bookingCode = quote.bookingCode || verifiedBookingCode;
      quoteId = quote.quoteId;
      total = Number(quote.totalPayable || 0);
      currentBooking = {
        ...currentBooking,
        hotel: { ...currentBooking.hotel, bookingCode, quoteId, price: quote.totalPayable, isTotalPrice: true },
        room: { ...currentBooking.room, bookingCode, quoteId },
      };
      setHotelBooking?.(currentBooking);
    }
    if (!bookingCode || !quoteId) {
      alert("Hotel fare session expired. Please return to review and try again.");
      navigate("/hotel-review");
      return;
    }
    setBusy(true);
    try {
      const { data: order } = await api.post("/api/payments/create-order", {
        amount: total,
        description: `Hotel booking ${currentBooking.hotel.name}`,
        bookingType: "hotel",
        flightId: undefined,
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
        description: `Hotel booking ${currentBooking.hotel.name}`,
        order_id: order.orderId,
        prefill: { email: contact?.email, contact: contact?.phone },
        handler: async (paymentResponse) => {
          try {
            const { data: result } = await api.post("/api/hotels/book", {
              bookingCode,
              quoteId,
              hotelCode: currentBooking.hotel.id,
              hotelName: currentBooking.hotel.name,
              checkIn: search.checkIn,
              checkOut: search.checkOut,
              nights: booking.nights || 1,
              cityName: search.city,
              paymentsRowId: order.paymentsRowId,
              razorpayOrderId: paymentResponse.razorpay_order_id,
              razorpayPaymentId: paymentResponse.razorpay_payment_id,
              razorpaySignature: paymentResponse.razorpay_signature,
              guests: [{
                title: guest?.title || "Mr",
                firstName: guest?.first || "",
                lastName: guest?.last || "",
                phone: contact?.phone || "",
                email: contact?.email || "",
              }],
            });
            onConfirm({ ...result, total, paidAt: new Date().toISOString() });
            navigate("/hotel-ticket");
          } catch (error) {
            alert(error.response?.data?.error || "Hotel booking could not be completed.");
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
  return (
    <div className="sb-app-bg">
      <Header />
      <Stepper steps={HOTEL_STEPS} currentStep={3} />
      <main className="sb-checkout">
        <div className="sb-checkout-main">
          <button className="sb-back-link" onClick={() => navigate("/hotel-review")}>
            <i className="bi bi-arrow-left" /> Back to review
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
                          placeholder="***"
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
                    {["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank"].map(
                      (bank) => (
                        <label key={bank}>
                          <input
                            type="radio"
                            name="hotel-bank"
                            defaultChecked={bank === "HDFC Bank"}
                          />
                          <span>{bank}</span>
                        </label>
                      ),
                    )}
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
          <PriceSummary type="hotel" search={search} booking={booking} promo={promo} />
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
        </div>
      </main>
    </div>
  );
}
