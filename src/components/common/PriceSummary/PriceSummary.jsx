import { getTripMultiplier, money } from "../../../booking/shared/bookingData";
import "./PriceSummary.css";

/**
 * Shared price/fare summary card.
 *
 * Replaces the two previously-duplicated implementations:
 * - booking/modules/PriceSummary/PriceSummary.jsx        (flight flow)
 * - booking/modules/HotelPriceSummary/HotelPriceSummary.jsx (hotel flow)
 *
 * The two were ~80% identical DOM/markup; the only real differences were
 * the pricing formula and a couple of copy strings, so those are kept
 * exactly as they were, split by `type`, rather than rewritten.
 *
 * type="flight" reproduces the flight PriceSummary exactly, same props:
 *   search, booking, insurance, promo, seatCost
 *   plus `addons` — an optional [{ label, price }] list for extra line
 *   items (seat/baggage/meal add-ons picked on the seat-selection step),
 *   each rendered as its own row and folded into the total.
 *   plus `passengers`/`selectedSeats` — optional, from the seat-selection
 *   step's useSeatSelection() — when passed, renders a per-passenger seat
 *   assignment list above the price breakdown (this is what used to be a
 *   separate FareSummary card on the /seats page).
 *   plus `feeQuote` — optional, the real object POST /fees/quote returns
 *   ({ baseFare, gstAmount, markupAmount, gatewayFeeAmount, totalPayable }).
 *   When passed (on /payment, once fetched), base/taxes/convenience/total
 *   use these real backend-computed numbers instead of the flat estimate
 *   formula below — so what's shown always matches what's actually charged.
 *
 * type="hotel" reproduces HotelPriceSummary exactly, same props:
 *   search, booking, promo
 */
export default function PriceSummary({
  type = "flight",
  search,
  booking,
  insurance = false,
  promo = false,
  seatCost = 0,
  addons = [],
  passengers,
  selectedSeats,
  feeQuote,
  // Optional — lets a caller (currently just the seat-selection page) put a
  // "Continue" action right in the fare card instead of only at the bottom
  // of the page. Left undefined everywhere else, so Review/Payment/Hotel
  // callers render exactly as before.
  onContinue,
  continueLabel = "Continue to payment",
  continueDisabled = false,
}) {
  if (type === "hotel") {
    const nights = booking.nights || 1;
    const rooms = search.rooms || 1;
    // The selected room's real price once one's picked; falls back to the
    // hotel's cheapest-room price (from search) before that. Once a real
    // feeQuote exists (POST /fees/quote on the payment step), its numbers
    // are used instead so the total always matches what's actually charged.
    const roomPrice = booking.room?.price ?? booking.hotel.price;
    const base = feeQuote ? feeQuote.baseFare : roomPrice * nights * rooms;
    const taxes = feeQuote ? feeQuote.gstAmount : Math.round(base * 0.12);
    const convenience = feeQuote ? feeQuote.markupAmount + feeQuote.gatewayFeeAmount : 299;
    const total = feeQuote ? feeQuote.totalPayable : base + taxes + convenience;
    return (
      <aside className="sb-price-card">
        <h3>Hotel summary</h3>
        <div>
          <span>
            Room price ({rooms} room{rooms > 1 ? "s" : ""} x {nights} night
            {nights > 1 ? "s" : ""})
          </span>
          <b>{money(base)}</b>
        </div>
        <div>
          <span>Taxes & fees</span>
          <b>{money(taxes)}</b>
        </div>
        <div>
          <span>Convenience fee</span>
          <b>{money(convenience)}</b>
        </div>
        {promo && (
          <div className="sb-discount">
            <span>Coupon "{promo}"</span>
            <small>Verified when you pay</small>
          </div>
        )}
        <hr />
        <div className="sb-total">
          <span>
            Total amount<small>before any coupon, including taxes</small>
          </span>
          <b>{money(total)}</b>
        </div>
        <div className="sb-safe">
          <i className="bi bi-shield-lock-fill" />
          <span>
            <b>Safe & secure booking</b>
            <small>Instant hotel confirmation</small>
          </span>
        </div>
      </aside>
    );
  }

  // Once a real return flight is selected, use its real price instead of the
  // placeholder tripMultiplier (which just doubled the outbound price).
  const hasReturnLeg = !!booking.returnFlight;
  const tripMultiplier = hasReturnLeg ? 2 : getTripMultiplier(search);
  const outboundBase = booking.flight.price + booking.fare.extra;
  const returnBase = hasReturnLeg
    ? booking.returnFlight.price + (booking.returnFare?.extra || 0)
    : 0;
  const base = feeQuote
    ? feeQuote.baseFare
    : hasReturnLeg
      ? (outboundBase + returnBase) * search.adults
      : outboundBase * search.adults * tripMultiplier;
  const taxes = feeQuote ? feeQuote.gstAmount : 899 * search.adults * tripMultiplier;
  const convenience = feeQuote
    ? feeQuote.markupAmount + feeQuote.gatewayFeeAmount
    : 349 * tripMultiplier;
  const insuranceCost = insurance ? 249 * search.adults : 0;
  const discount = promo ? 500 : 0;
  const addonsTotal = addons.reduce((sum, a) => sum + (a.price || 0), 0);
  const total =
    (feeQuote ? feeQuote.totalPayable : base + taxes + convenience) +
    insuranceCost +
    seatCost +
    addonsTotal -
    discount;
  const getSeatPrice = (seatId) =>
    selectedSeats?.find((seat) => seat.id === seatId)?.price ?? 0;

  return (
    <aside className="sb-price-card">
      <h3>Fare summary</h3>

      {passengers && (
        <section className="sb-price-passengers">
          <h4>Passengers</h4>
          {passengers.map((p) => (
            <div className="sb-price-passenger-row" key={p.id}>
              <span className="sb-price-passenger-who">
                <i className="bi bi-person-fill" />
                <span>
                  <b>{p.name}</b>
                  <small>{p.type}</small>
                </span>
              </span>
              {p.seat ? (
                <span className="sb-price-seat-tag">
                  <i className="bi bi-bookmark-check-fill" /> {p.seat} ·{" "}
                  {money(getSeatPrice(p.seat))}
                </span>
              ) : (
                <span className="sb-price-no-seat">Not selected</span>
              )}
            </div>
          ))}
        </section>
      )}

      <div>
        <span>
          Base fare ({search.adults} adult{search.adults > 1 ? "s" : ""}
          {tripMultiplier > 1 ? ` x ${tripMultiplier} sectors` : ""})
        </span>
        <b>{money(base)}</b>
      </div>
      <div>
        <span>Taxes & surcharges</span>
        <b>{money(taxes)}</b>
      </div>
      <div>
        <span>Convenience fee</span>
        <b>{money(convenience)}</b>
      </div>
      {insurance && (
        <div>
          <span>Travel insurance</span>
          <b>{money(insuranceCost)}</b>
        </div>
      )}
      {seatCost > 0 && (
        <div>
          <span>Seat selection</span>
          <b>{money(seatCost)}</b>
        </div>
      )}
      {addons
        .filter((addon) => addon.price > 0)
        .map((addon) => (
          <div key={addon.label}>
            <span>{addon.label}</span>
            <b>{money(addon.price)}</b>
          </div>
        ))}
      {promo && (
        <div className="sb-discount">
          <span>Promo discount</span>
          <b>-{money(discount)}</b>
        </div>
      )}
      <hr />
      <div className="sb-total">
        <span>
          Total amount<small>including all taxes</small>
        </span>
        <b>{money(total)}</b>
      </div>
      <div className="sb-safe">
        <i className="bi bi-shield-lock-fill" />
        <span>
          <b>Safe & secure booking</b>
          <small>256-bit encrypted payments</small>
        </span>
      </div>

      {onContinue && (
        <button
          type="button"
          className="sb-price-continue-btn"
          onClick={onContinue}
          disabled={continueDisabled}
        >
          {continueLabel}
        </button>
      )}
    </aside>
  );
}
