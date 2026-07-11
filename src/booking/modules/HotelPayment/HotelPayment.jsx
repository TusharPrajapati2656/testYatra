import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { money, HOTEL_STEPS } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";
import "./HotelPayment.css";

export default function HotelPayment({ search, booking, promo, onConfirm }) {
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
  const base = booking.hotel.price * (booking.nights || 1) * search.rooms;
  const total = base + Math.round(base * 0.12) + 299 - (promo ? 500 : 0);
  const canPay =
    method === "upi"
      ? upi.includes("@")
      : method === "card"
        ? card.number.replace(/\s/g, "").length === 16 &&
          card.name &&
          card.expiry.length >= 5 &&
          card.cvv.length === 3
        : true;
  const pay = () => {
    setBusy(true);
    setTimeout(() => {
      onConfirm({
        pnr: `HT${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        bookingId: `HB-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
        total,
        paidAt: new Date().toISOString(),
      });
      navigate("/hotel-ticket");
    }, 1200);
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
            disabled={!canPay || busy}
            onClick={pay}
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
