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
}) {
  if (type === "hotel") {
    const nights = booking.nights || 1;
    const rooms = search.rooms || 1;
    // TBO hotel search returns a room's TotalFare for the complete stay.
    // Keep the legacy calculation only for locally-created/mock hotel records.
    const base = booking.hotel.isTotalPrice
      ? booking.hotel.price * rooms
      : booking.hotel.price * nights * rooms;
    const taxes = Math.round(base * 0.12);
    const convenience = 299;
    const discount = promo ? 500 : 0;
    const total = base + taxes + convenience - discount;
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
            <small>Instant hotel confirmation</small>
          </span>
        </div>
      </aside>
    );
  }

  const tripMultiplier = getTripMultiplier(search);
  const base = feeQuote
    ? feeQuote.baseFare
    : (booking.flight.price + booking.fare.extra) * search.adults * tripMultiplier;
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
    </aside>
  );
}
