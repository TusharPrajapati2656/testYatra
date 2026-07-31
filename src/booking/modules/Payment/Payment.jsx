import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { money, FLIGHT_STEPS, cabinClassParam } from "../../shared/bookingData";
import { NATIONALITY_ISO } from "../../../constants/countries";
import api from "../../../services/api";
import { loadRazorpayScript } from "../../../utils/loadRazorpay";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";
import ItineraryCard from "../ItineraryCard/ItineraryCard";
import "./Payment.css";

// Review.jsx's traveller shape -> TekTravels' TKPassenger shape (types/flight.ts
// on the backend). PaxType/Title now come straight from the passenger form
// (Adult/Child/Infant each pick from their own real Title options there).
const PAX_TYPE_CODE = { Adult: 1, Child: 2, Infant: 3 };

const buildPassengers = (travellers, contact, gst) => {
  // Children/Infants travel on the lead adult's nationality — Review.jsx
  // doesn't even show them their own nationality field.
  const leadAdultNationality = travellers.find((t) => t.paxType === "Adult")?.nationality || "";

  return travellers.map((t, i) => {
    // t.dateOfBirth is already a real 'YYYY-MM-DD' value from DobPicker
    // (Review.jsx) — no display-format parsing needed.
    const nationality = t.paxType === "Adult" ? t.nationality : leadAdultNationality;
    return {
      Title: t.title || (t.gender === "Female" ? "Ms" : "Mr"),
      FirstName: (t.first || "").trim(),
      LastName: (t.last || "").trim(),
      PaxType: PAX_TYPE_CODE[t.paxType] || 1,
      DateOfBirth: t.dateOfBirth ? `${t.dateOfBirth}T00:00:00` : "",
      Gender: t.gender === "Female" ? 2 : 1,
      Nationality: NATIONALITY_ISO[nationality] || "IN",
      PassportNo: t.passportNo || "",
      PassportExpiry: t.passportExpiry ? `${t.passportExpiry}T00:00:00` : "",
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
};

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

  // Real traveller counts by pax type, for the "who this booking is for"
  // summary — travellers[] is already ordered Adults, then Children, then
  // Infants (see buildTravellers in bookingData.js).
  const travellerCounts = travellers.reduce(
    (acc, t) => ({ ...acc, [t.paxType]: (acc[t.paxType] || 0) + 1 }),
    {},
  );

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
              class: cabinClassParam(search.cabin || "Economy"),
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
                <h2>Booking Summary</h2>
                <p>Review your trip, travellers and fare before you pay.</p>

                <div className="sb-payment-itineraries">
                  <ItineraryCard
                    search={search}
                    booking={booking}
                    label={isRoundTrip ? "Departure" : undefined}
                  />
                  {isRoundTrip && (
                    <ItineraryCard
                      search={search}
                      booking={booking}
                      flight={booking.returnFlight}
                      fare={booking.returnFare}
                      label="Return"
                    />
                  )}
                </div>

                <div className="sb-payment-section">
                  <div className="sb-traveller-head">
                    <h3>
                      <i className="bi bi-people-fill" /> Travellers ({travellers.length})
                    </h3>
                    <span className="sb-traveller-count-pill">
                      <i className="bi bi-person-fill" />
                      {[
                        travellerCounts.Adult > 0 &&
                          `${travellerCounts.Adult} Adult${travellerCounts.Adult > 1 ? "s" : ""}`,
                        travellerCounts.Child > 0 &&
                          `${travellerCounts.Child} Child${travellerCounts.Child > 1 ? "ren" : ""}`,
                        travellerCounts.Infant > 0 &&
                          `${travellerCounts.Infant} Infant${travellerCounts.Infant > 1 ? "s" : ""}`,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </div>
                  <ul className="sb-payment-traveller-list">
                    {travellers.map((t, i) => (
                      <li key={i}>
                        <div className="sb-traveller-avatar">
                          <i className="bi bi-person-fill" />
                        </div>
                        <div className="sb-traveller-info">
                          <span className="sb-traveller-name">
                            {[t.title, t.first, t.last].filter(Boolean).join(" ") || `Traveller ${i + 1}`}
                          </span>
                          <em className="sb-traveller-type-badge">
                            <i className="bi bi-check-circle-fill" /> {t.paxType}
                          </em>
                        </div>
                        <div className="sb-traveller-divider" />
                        <div className="sb-traveller-meta">
                          <div className="sb-traveller-meta-icon">
                            <i className="bi bi-person-vcard-fill" />
                          </div>
                          <div>
                            <small>Passenger Type</small>
                            <b>{t.paxType.toUpperCase()}</b>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="sb-payment-section">
                  <h3>
                    <i className="bi bi-receipt" /> Fare Breakdown
                  </h3>
                  <div className="sb-payment-fare-list">
                    <div className="sb-payment-fare-row">
                      <div className="sb-fare-row-icon sb-fare-row-icon--blue">
                        <i className="bi bi-receipt" />
                      </div>
                      <span>Base fare & airline taxes</span>
                      <b>{money(feeQuote.baseFare + feeQuote.gstAmount)}</b>
                    </div>
                    <div className="sb-payment-fare-row">
                      <div className="sb-fare-row-icon sb-fare-row-icon--green">
                        <i className="bi bi-wallet2" />
                      </div>
                      <span>Convenience fee</span>
                      <b>{money(feeQuote.markupAmount + feeQuote.gatewayFeeAmount)}</b>
                    </div>
                    {insuranceCost > 0 && (
                      <div className="sb-payment-fare-row">
                        <div className="sb-fare-row-icon sb-fare-row-icon--blue">
                          <i className="bi bi-shield-check" />
                        </div>
                        <span>Travel insurance</span>
                        <b>{money(insuranceCost)}</b>
                      </div>
                    )}
                    {seatCost > 0 && (
                      <div className="sb-payment-fare-row">
                        <div className="sb-fare-row-icon sb-fare-row-icon--amber">
                          <i className="bi bi-person-square" />
                        </div>
                        <span>Seat selection</span>
                        <b>{money(seatCost)}</b>
                      </div>
                    )}
                    {mealsCost > 0 && (
                      <div className="sb-payment-fare-row">
                        <div className="sb-fare-row-icon sb-fare-row-icon--purple">
                          <i className="bi bi-cup-hot" />
                        </div>
                        <span>Meals</span>
                        <b>{money(mealsCost)}</b>
                      </div>
                    )}
                    {baggageCost > 0 && (
                      <div className="sb-payment-fare-row">
                        <div className="sb-fare-row-icon sb-fare-row-icon--amber">
                          <i className="bi bi-suitcase2" />
                        </div>
                        <span>Extra baggage</span>
                        <b>{money(baggageCost)}</b>
                      </div>
                    )}
                    {discount > 0 && (
                      <div className="sb-payment-fare-row sb-payment-fare-row--discount">
                        <div className="sb-fare-row-icon sb-fare-row-icon--green">
                          <i className="bi bi-tag-fill" />
                        </div>
                        <span>Promo discount</span>
                        <b>-{money(discount)}</b>
                      </div>
                    )}
                    <div className="sb-payment-fare-row sb-payment-fare-row--total">
                      <div className="sb-fare-row-icon sb-fare-row-icon--blue">
                        <i className="bi bi-wallet2" />
                      </div>
                      <span>Total payable</span>
                      <b>{total != null ? money(total) : "--"}</b>
                    </div>
                  </div>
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
