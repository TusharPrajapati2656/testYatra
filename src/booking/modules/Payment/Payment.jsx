import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { money, FLIGHT_STEPS, parseDobDisplay } from "../../shared/bookingData";
import { NATIONALITY_ISO } from "../../../constants/countries";
import api from "../../../services/api";
import { loadRazorpayScript } from "../../../utils/loadRazorpay";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";
import "./Payment.css";

// Review.jsx's traveller shape -> TekTravels' TKPassenger shape (types/flight.ts
// on the backend). This app's passenger form only collects adults (no
// child/infant type picker), so PaxType is always 1 (Adult).
const buildPassengers = (travellers, contact, gst) =>
  travellers.map((t, i) => {
    const dob = parseDobDisplay(t.dateOfBirth || "");
    return {
      Title: t.gender === "Female" ? "Ms" : "Mr",
      FirstName: (t.first || "").trim(),
      LastName: (t.last || "").trim(),
      PaxType: 1,
      DateOfBirth: dob ? `${dob}T00:00:00` : "",
      Gender: t.gender === "Female" ? 2 : 1,
      Nationality: NATIONALITY_ISO[t.nationality] || "IN",
      PassportNo: "",
      PassportExpiry: "",
      AddressLine1: "",
      AddressLine2: "",
      ContactNo: i === 0 ? contact.phone || "" : "",
      Email: i === 0 ? contact.email || "" : "",
      IsLeadPax: i === 0,
      FF_AirlineCode: "",
      FF_FrequentFlyerNo: "",
      GSTNumber: gst?.enabled ? gst.number || "" : "",
      GSTCompanyName: gst?.enabled ? gst.company || "" : "",
      GSTCompanyAddress: gst?.enabled ? gst.address || "" : "",
      GSTCompanyEmail: gst?.enabled ? gst.email || "" : "",
      GSTCompanyContactNumber: "",
    };
  });

export default function Payment({
  search,
  booking,
  travellers = [],
  contact = { phone: "", email: "" },
  gst,
  insurance,
  promo,
  legSelections = {
    outbound: { seats: [], meals: [], baggage: null },
    return: { seats: [], meals: [], baggage: null },
  },
  onConfirm,
}) {
  const navigate = useNavigate();
  const isRoundTrip = !!booking.returnFlight;
  // Two independent real quotes (each its own quoteId, required separately
  // by POST /bookings) for a round trip — kept apart so both can be sent to
  // the booking call, merged into one object only for on-screen totals.
  const [outboundQuote, setOutboundQuote] = useState(null);
  const [returnQuote, setReturnQuote] = useState(null);
  const [quoteStatus, setQuoteStatus] = useState("loading"); // loading | ready | error
  const [quoteError, setQuoteError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState(null);

  // Real, backend-computed fare(s) — base + markup + gateway fee + GST — the
  // same numbers Razorpay will actually be asked to charge. Re-quoted if the
  // user navigates back and forth, since TekTravels fares can move.
  useEffect(() => {
    if (!booking.flight) return;

    let cancelled = false;
    setQuoteStatus("loading");
    setQuoteError(null);

    const quoteFor = (flight) =>
      api
        .post("/fees/quote", {
          bookingType: "flight",
          resultIndex: flight.id,
          traceId: flight.traceId,
          adults: search.adults || 1,
          scope: "global",
        })
        .then(({ data }) => data);

    Promise.all([
      quoteFor(booking.flight),
      booking.returnFlight ? quoteFor(booking.returnFlight) : Promise.resolve(null),
    ])
      .then(([outQuote, retQuote]) => {
        if (cancelled) return;
        setOutboundQuote(outQuote);
        setReturnQuote(retQuote);
        setQuoteStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setQuoteError(
          err.response?.data?.error || "Couldn't confirm the current fare. Please try again.",
        );
        setQuoteStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [
    booking.flight?.id,
    booking.flight?.traceId,
    booking.returnFlight?.id,
    booking.returnFlight?.traceId,
    search.adults,
  ]);

  if (!booking.flight) return <Navigate to="/flights" replace />;

  // Sum of both legs' real quotes for on-screen totals — the actual booking
  // call still sends outboundQuote.quoteId/returnQuote.quoteId separately.
  const feeQuote = outboundQuote
    ? {
        baseFare: outboundQuote.baseFare + (returnQuote?.baseFare || 0),
        gstAmount: outboundQuote.gstAmount + (returnQuote?.gstAmount || 0),
        markupAmount: outboundQuote.markupAmount + (returnQuote?.markupAmount || 0),
        gatewayFeeAmount: outboundQuote.gatewayFeeAmount + (returnQuote?.gatewayFeeAmount || 0),
        totalPayable: outboundQuote.totalPayable + (returnQuote?.totalPayable || 0),
      }
    : null;

  const outboundSel = legSelections.outbound || { seats: [], meals: [], baggage: null };
  const returnSel = legSelections.return || { seats: [], meals: [], baggage: null };
  const seatCostOf = (sel) => sel.seats.reduce((sum, seat) => sum + (seat.price || 0), 0);
  const mealsCostOf = (sel) => (sel.meals || []).reduce((sum, m) => sum + m.price * m.qty, 0);
  const mealsQty = (sel) => (sel.meals || []).reduce((sum, m) => sum + m.qty, 0);
  const baggageCostOf = (sel) => (sel.baggage?.price || 0) * Math.max(1, travellers.length);

  const seatCost = seatCostOf(outboundSel) + (isRoundTrip ? seatCostOf(returnSel) : 0);
  const mealsCost = mealsCostOf(outboundSel) + (isRoundTrip ? mealsCostOf(returnSel) : 0);
  const baggageCost = baggageCostOf(outboundSel) + (isRoundTrip ? baggageCostOf(returnSel) : 0);
  const insuranceCost = insurance ? 249 * (search.adults || 1) : 0;
  const discount = promo ? 500 : 0;
  const total = feeQuote
    ? feeQuote.totalPayable + insuranceCost + seatCost + mealsCost + baggageCost - discount
    : null;

  const canPay = quoteStatus === "ready" && !busy;

  const pay = async () => {
    if (!feeQuote) return;
    setBusy(true);
    setPayError(null);

    try {
      const { data: order } = await api.post("/payments/create-order", {
        amount: total,
        description: isRoundTrip
          ? `AirDunia flight ${search.from}-${search.to}-${search.from}`
          : `AirDunia flight ${search.from}-${search.to}`,
        bookingType: "flight",
        flightId: booking.flight.id,
      });

      const scriptOk = await loadRazorpayScript();
      if (!scriptOk) {
        throw new Error("Couldn't load the payment gateway. Check your connection and try again.");
      }

      const lead = travellers[0] || {};

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "AirDunia",
        description: `${search.from} → ${search.to}`,
        prefill: {
          name: `${lead.first || ""} ${lead.last || ""}`.trim(),
          email: contact.email,
          contact: contact.phone,
        },
        theme: { color: "#087dd1" },
        handler: async (response) => {
          try {
            const rawArraysOf = (sel) => ({
              seatDynamic: sel.seats.map((s) => s.raw).filter(Boolean),
              mealDynamic: (sel.meals || [])
                .flatMap((m) => Array.from({ length: m.qty }, () => m.raw))
                .filter(Boolean),
              baggage: sel.baggage?.raw
                ? Array.from({ length: Math.max(1, travellers.length) }, () => sel.baggage.raw)
                : [],
            });
            const outboundRaw = rawArraysOf(outboundSel);

            const bookingPayload = {
              bookingType: "flight",
              passengers: buildPassengers(travellers, contact, gst),
              contactEmail: contact.email,
              contactPhone: contact.phone,
              flightId: booking.flight.id,
              traceId: booking.flight.traceId,
              quoteId: outboundQuote.quoteId,
              from: search.from,
              to: search.to,
              date: search.departure,
              adults: String(search.adults || 1),
              children: String(search.children || 0),
              infants: String(search.infants || 0),
              class: search.cabin || "Economy",
              seatDynamic: outboundRaw.seatDynamic,
              mealDynamic: outboundRaw.mealDynamic,
              baggage: outboundRaw.baggage,
              paymentsRowId: order.paymentsRowId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            };

            if (isRoundTrip) {
              const returnRaw = rawArraysOf(returnSel);
              bookingPayload.returnFlightId = booking.returnFlight.id;
              bookingPayload.returnQuoteId = returnQuote.quoteId;
              bookingPayload.returnDate = search.returnDate;
              bookingPayload.returnSeatDynamic = returnRaw.seatDynamic;
              bookingPayload.returnMealDynamic = returnRaw.mealDynamic;
              bookingPayload.returnBaggage = returnRaw.baggage;
            }

            const { data: result } = await api.post("/bookings", bookingPayload);

            onConfirm({
              pnr: result.pnr,
              returnPnr: result.returnPnr,
              bookingId: result.bookingRef,
              status: result.status,
              total: result.amount,
              paidAt: new Date().toISOString(),
            });
            navigate("/ticket");
          } catch (err) {
            setPayError(
              (err.response?.data?.error ||
                "Payment succeeded but we couldn't finish booking your flight.") +
                ` Contact support with payment ID ${response.razorpay_payment_id}.`,
            );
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
      <Stepper steps={FLIGHT_STEPS} currentStep={3} />
      <main className="sb-checkout">
        <div className="sb-checkout-main">
          <button className="sb-back-link" onClick={() => navigate("/seats")}>
            <i className="bi bi-arrow-left" /> Back to seat selection
          </button>
          <h1>Confirm and pay</h1>
          <p>All transactions are secure and encrypted, powered by Razorpay.</p>

          <section className="sb-payment-card">
            {quoteStatus === "loading" && (
              <div className="sb-search-notice">
                <i className="bi bi-info-circle" />
                <span>Confirming the current fare with the airline…</span>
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
            type="flight"
            search={search}
            booking={booking}
            insurance={insurance}
            promo={promo}
            feeQuote={feeQuote}
            addons={
              isRoundTrip
                ? [
                    { label: "Outbound seat selection", price: seatCostOf(outboundSel) },
                    { label: "Return seat selection", price: seatCostOf(returnSel) },
                    {
                      label: `Outbound meals (${mealsQty(outboundSel)})`,
                      price: mealsCostOf(outboundSel),
                    },
                    {
                      label: `Return meals (${mealsQty(returnSel)})`,
                      price: mealsCostOf(returnSel),
                    },
                    { label: `Outbound ${outboundSel.baggage?.title || "baggage"}`, price: baggageCostOf(outboundSel) },
                    { label: `Return ${returnSel.baggage?.title || "baggage"}`, price: baggageCostOf(returnSel) },
                  ]
                : [
                    { label: "Seat selection", price: seatCost },
                    { label: `Meals (${mealsQty(outboundSel)})`, price: mealsCost },
                    { label: outboundSel.baggage?.title || "Baggage", price: baggageCost },
                  ]
            }
          />
          <button className="sb-primary sb-pay-continue" disabled={!canPay} onClick={pay}>
            {busy ? (
              <>
                <span className="sb-spinner" /> Processing payment...
              </>
            ) : quoteStatus === "loading" ? (
              "Confirming fare..."
            ) : (
              <>
                Pay {total != null ? money(total) : ""} securely{" "}
                <i className="bi bi-lock-fill" />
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
