import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import SeatSelection from "../../../pages/AeroPage/page/SeatSelection/SeatSelect";
import { FLIGHT_STEPS, money } from "../../shared/bookingData";
import { useFareQuote } from "../../../hooks/useFareQuote";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import "./SeatPage.css";

const emptyLeg = () => ({ seats: [], meals: [], baggage: null });

export default function SeatPage({
  search,
  booking,
  setBooking,
  travellers,
  contact,
  insurance,
  promo,
  legSelections = { outbound: emptyLeg(), return: emptyLeg() },
  onComplete,
}) {
  const navigate = useNavigate();
  const { checkFare, status: fareCheckStatus } = useFareQuote();
  // Last checkpoint before Payment mounts — re-confirms the live price for
  // every leg one more time (prices can drift during seat/addon selection,
  // same as the check already run on Review). { outbound, return, legResult }
  // where outbound/return are each null (unchanged) or { oldPrice, newPrice }.
  const [priceChangeModal, setPriceChangeModal] = useState(null);
  // Round trip: seats/meals/baggage are collected once per leg on this same
  // page — outbound first, then the return leg's flight/fare are swapped in
  // and the whole flow runs again before handing off to Payment.
  const [activeLeg, setActiveLeg] = useState("outbound");
  // Seeded from whatever was already picked (e.g. coming back from
  // Payment) so re-confirming the return leg without touching outbound
  // again doesn't silently send an empty outbound leg to onComplete.
  const [outboundResult, setOutboundResult] = useState(() =>
    legSelections.outbound?.seats?.length ? legSelections.outbound : null,
  );

  if (!booking.flight) return <Navigate to="/flights" replace />;

  const isRoundTrip = !!booking.returnFlight;
  const activeFlight = activeLeg === "outbound" ? booking.flight : booking.returnFlight;
  const activeFare = activeLeg === "outbound" ? booking.fare : booking.returnFare;
  const isLastLeg = !isRoundTrip || activeLeg === "return";

  const completeBooking = (legResult) => {
    onComplete({
      outbound: isRoundTrip ? outboundResult : legResult,
      return: isRoundTrip ? legResult : emptyLeg(),
    });
    navigate("/payment");
  };

  // Fails open, same as the Review-page check: a failed/unavailable live
  // price call shouldn't block the traveller from reaching Payment — but
  // they see that it didn't run, rather than it silently passing as unchanged.
  const finalizeBooking = async (legResult) => {
    const outboundQuote = await checkFare(booking.flight.id, booking.flight.traceId);
    const returnQuote = isRoundTrip
      ? await checkFare(booking.returnFlight.id, booking.returnFlight.traceId)
      : null;

    const checkFailed = !outboundQuote || (isRoundTrip && !returnQuote);
    if (checkFailed) {
      setPriceChangeModal({ outbound: null, return: null, legResult, checkFailed: true });
      return;
    }

    const outboundChanged = outboundQuote?.isPriceChanged
      ? { oldPrice: booking.flight.price, newPrice: outboundQuote.price }
      : null;
    const returnChanged = returnQuote?.isPriceChanged
      ? { oldPrice: booking.returnFlight.price, newPrice: returnQuote.price }
      : null;

    if (!outboundChanged && !returnChanged) {
      completeBooking(legResult);
      return;
    }

    setPriceChangeModal({ outbound: outboundChanged, return: returnChanged, legResult });
  };

  const acceptPriceChange = () => {
    setBooking((prev) => ({
      ...prev,
      flight: priceChangeModal.outbound
        ? { ...prev.flight, price: priceChangeModal.outbound.newPrice }
        : prev.flight,
      returnFlight: priceChangeModal.return
        ? { ...prev.returnFlight, price: priceChangeModal.return.newPrice }
        : prev.returnFlight,
    }));
    const { legResult } = priceChangeModal;
    setPriceChangeModal(null);
    completeBooking(legResult);
  };

  const cancelPriceChange = () => setPriceChangeModal(null);

  return (
    <div className="sb-app-bg">
      <Header />
      <Stepper steps={FLIGHT_STEPS} currentStep={2} />
      <SeatSelection
        // Forces a clean remount on a leg switch — a fresh SSR fetch and
        // seat/meal/baggage state instead of relying on props swapping under
        // an already-mounted component.
        key={activeFlight.id}
        search={search}
        booking={booking}
        flight={activeFlight}
        fare={activeFare}
        legLabel={isRoundTrip ? (activeLeg === "outbound" ? "Departure" : "Return") : undefined}
        continueLabel={isLastLeg ? "Continue to payment" : "Continue to Return Flight Seat Selection"}
        contact={contact}
        insurance={insurance}
        promo={promo}
        travellerData={travellers}
        // Whatever was already picked for whichever leg is active — lets a
        // trip back from Payment (or a leg-switch) land with the prior
        // seats/meals/baggage already applied instead of starting blank.
        initialSelection={activeLeg === "outbound" ? legSelections.outbound : legSelections.return}
        onBack={() => {
          if (isRoundTrip && activeLeg === "return") {
            setActiveLeg("outbound");
          } else {
            navigate("/review");
          }
        }}
        onContinue={(seats, addons) => {
          const legResult = {
            seats,
            meals: addons?.meals || [],
            baggage: addons?.baggage || null,
          };

          if (isRoundTrip && activeLeg === "outbound") {
            setOutboundResult(legResult);
            setActiveLeg("return");
            return;
          }

          finalizeBooking(legResult);
        }}
      />

      {fareCheckStatus === "checking" && (
        <div className="sb-modal-backdrop">
          <div className="sb-flight-detail-modal sb-addons-prompt-modal">
            <div className="sb-addons-prompt-body" style={{ textAlign: "center" }}>
              <p>Confirming the latest fare with the airline…</p>
            </div>
          </div>
        </div>
      )}

      {priceChangeModal && (
        <div className="sb-modal-backdrop" onMouseDown={cancelPriceChange}>
          <div
            className="sb-flight-detail-modal sb-addons-prompt-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="sb-modal-head">
              <h2>{priceChangeModal.checkFailed ? "Couldn't confirm the live fare" : "Fare has changed"}</h2>
              <button onClick={cancelPriceChange} aria-label="Close">
                <i className="bi bi-x-lg" />
              </button>
            </div>
            <div className="sb-addons-prompt-body">
              {priceChangeModal.checkFailed ? (
                <p>
                  We couldn't reach the airline to confirm the latest price
                  right now. You can continue to payment with the price shown,
                  or go back and try again.
                </p>
              ) : (
                <>
                  <p>
                    The airline updated the price since you searched. Review the
                    new fare before continuing to payment.
                  </p>
                  {priceChangeModal.outbound && (
                    <div className="sb-price-change-row">
                      <span>Departure flight</span>
                      <b>
                        {money(priceChangeModal.outbound.oldPrice)}
                        {" → "}
                        {money(priceChangeModal.outbound.newPrice)}
                      </b>
                    </div>
                  )}
                  {priceChangeModal.return && (
                    <div className="sb-price-change-row">
                      <span>Return flight</span>
                      <b>
                        {money(priceChangeModal.return.oldPrice)}
                        {" → "}
                        {money(priceChangeModal.return.newPrice)}
                      </b>
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="sb-addons-prompt-actions">
              <button type="button" className="skip-btn" onClick={cancelPriceChange}>
                Go back
              </button>
              <button type="button" className="sb-primary" onClick={acceptPriceChange}>
                {priceChangeModal.checkFailed ? "Continue to payment anyway" : "Accept new fare & continue to payment"}{" "}
                <i className="bi bi-arrow-right" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
