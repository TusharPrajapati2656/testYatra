import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { money, HOTEL_STEPS } from "../../shared/bookingData";
import api from "../../../services/api";
import { loadRazorpayScript } from "../../../utils/loadRazorpay";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";
import "./HotelPayment.css";

export default function HotelPayment({
  search,
  booking,
  guest = { title: "", first: "", last: "", pan: "" },
  contact = { phone: "", email: "" },
  gst,
  promo,
  onConfirm,
}) {
  const navigate = useNavigate();
  const [quote, setQuote] = useState(null);
  const [quoteStatus, setQuoteStatus] = useState("loading"); // loading | ready | error
  const [quoteError, setQuoteError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState(null);

  // Real, backend-computed rate — the same number Razorpay will actually be
  // asked to charge. /fees/quote internally re-runs PreBook too, so its
  // returned bookingCode is fresher than the one from the detail page.
  useEffect(() => {
    if (!booking.prebook?.bookingCode) return;

    let cancelled = false;
    setQuoteStatus("loading");
    setQuoteError(null);

    api
      .post("/fees/quote", {
        bookingType: "hotel",
        bookingCode: booking.prebook.bookingCode,
        scope: "global",
      })
      .then(({ data }) => {
        if (cancelled) return;
        setQuote(data);
        setQuoteStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setQuoteError(
          err.response?.data?.error || "Couldn't confirm the current rate. Please try again.",
        );
        setQuoteStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [booking.prebook?.bookingCode]);

  if (!booking.hotel || !booking.room || !booking.prebook) {
    return <Navigate to="/hotel-search-results" replace />;
  }

  const total = quote?.totalPayable ?? null;
  const canPay = quoteStatus === "ready" && !busy;

  const pay = async () => {
    if (!quote) return;
    setBusy(true);
    setPayError(null);

    try {
      const { data: order } = await api.post("/payments/create-order", {
        amount: total,
        description: `AirDunia hotel — ${booking.hotel.name}`,
        bookingType: "hotel",
        ...(promo ? { couponCode: promo } : {}),
      });

      const scriptOk = await loadRazorpayScript();
      if (!scriptOk) {
        throw new Error("Couldn't load the payment gateway. Check your connection and try again.");
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "AirDunia",
        description: booking.hotel.name,
        prefill: {
          name: `${guest.first || ""} ${guest.last || ""}`.trim(),
          email: contact.email,
          contact: contact.phone,
        },
        theme: { color: "#087dd1" },
        handler: async (response) => {
          try {
            const bookingPayload = {
              // The quote's own bookingCode is the freshest one (fees/quote
              // re-ran PreBook internally) — prefer it over the detail-page one.
              bookingCode: quote.bookingCode || booking.prebook.bookingCode,
              quoteId: quote.quoteId,
              hotelCode: booking.hotel.id,
              hotelName: booking.hotel.name,
              checkIn: search.checkIn,
              checkOut: search.checkOut,
              nights: booking.nights,
              cityName: search.cityName || search.city,
              paymentsRowId: order.paymentsRowId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              guestNationality: "IN",
              isVoucherBooking: true,
              guests: [
                {
                  title: guest.title || "Mr",
                  firstName: guest.first,
                  lastName: guest.last,
                  phone: contact.phone,
                  email: contact.email,
                  paxType: 1,
                  age: 30,
                  ...(booking.prebook?.panMandatory ? { pan: guest.pan } : {}),
                },
              ],
              // Backend reads presence via GSTNumber (capitalized) but the
              // value via gstNumber (camelCase) — send both.
              ...(gst?.enabled
                ? {
                    gstInfo: {
                      GSTNumber: gst.number,
                      gstNumber: gst.number,
                      companyName: gst.company,
                      companyAddress: gst.address,
                      companyEmail: gst.email,
                      companyContact: contact.phone,
                    },
                  }
                : {}),
              isPackageFare: false,
              isCorporate: false,
              source: "consumer",
            };

            const { data: result } = await api.post("/hotels/book", bookingPayload);

            onConfirm({
              pnr: result.confirmationNo || result.bookingRefNo || result.bookingRef,
              bookingId: result.bookingRef,
              status: result.bookingStatus,
              total: result.netAmount,
              paidAt: new Date().toISOString(),
            });
            navigate("/hotel-ticket");
          } catch (err) {
            if (err.response?.status === 409) {
              setPayError(
                err.response?.data?.message ||
                  "This room's price or cancellation policy just changed. Please go back and re-select the room.",
              );
            } else {
              setPayError(
                (err.response?.data?.error ||
                  "Payment succeeded but we couldn't finish booking your stay.") +
                  ` Contact support with payment ID ${response.razorpay_payment_id}.`,
              );
            }
            setBusy(false);
          }
        },
        modal: {
          ondismiss: () => setBusy(false),
        },
      });

      rzp.on("payment.failed", (resp) => {
        setPayError(resp.error?.description || "Payment failed. Please try again.");
        setBusy(false);
      });

      rzp.open();
    } catch (err) {
      setPayError(err.response?.data?.error || err.message || "Couldn't start payment. Please try again.");
      setBusy(false);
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
          <h1>Confirm and pay</h1>
          <p>All transactions are secure and encrypted, powered by Razorpay.</p>

          <section className="sb-payment-card">
            {quoteStatus === "loading" && (
              <div className="sb-search-notice">
                <i className="bi bi-info-circle" />
                <span>Confirming the current rate with the hotel…</span>
              </div>
            )}
            {quoteStatus === "error" && (
              <div className="sb-search-notice sb-search-notice--error">
                <i className="bi bi-info-circle" />
                <span>{quoteError}</span>
              </div>
            )}
            {quoteStatus === "ready" && (
              <div className="sb-gateway-panel">
                <h2>Pay securely with Razorpay</h2>
                <p>
                  Clicking "Pay" opens Razorpay's secure checkout — choose UPI, card,
                  netbanking or a wallet there.
                </p>
                <div className="sb-gateway-methods">
                  <span>
                    <i className="bi bi-phone" /> UPI
                  </span>
                  <span>
                    <i className="bi bi-credit-card" /> Cards
                  </span>
                  <span>
                    <i className="bi bi-bank" /> Netbanking
                  </span>
                  <span>
                    <i className="bi bi-wallet2" /> Wallets
                  </span>
                </div>
                {payError && (
                  <div className="sb-search-notice sb-search-notice--error">
                    <i className="bi bi-info-circle" />
                    <span>{payError}</span>
                  </div>
                )}
                <div className="sb-payment-security">
                  <i className="bi bi-lock-fill" /> Your card and bank details are entered
                  directly on Razorpay's page — never stored on our servers.
                </div>
              </div>
            )}
          </section>
        </div>
        <div className="sb-checkout-side">
          <PriceSummary
            type="hotel"
            search={search}
            booking={booking}
            promo={promo}
            feeQuote={quote}
          />
          <button className="sb-primary sb-pay-continue" disabled={!canPay} onClick={pay}>
            {busy ? (
              <>
                <span className="sb-spinner" /> Processing payment...
              </>
            ) : quoteStatus === "loading" ? (
              "Confirming rate..."
            ) : (
              <>
                Pay {total != null ? money(total) : ""} securely{" "}
                <i className="bi bi-lock-fill" />
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
