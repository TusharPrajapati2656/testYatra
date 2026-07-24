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
  const base =
    (booking.flight.price + booking.fare.extra) * search.adults * tripMultiplier;
  const taxes = 899 * search.adults * tripMultiplier;
  const convenience = 349 * tripMultiplier;
  const insuranceCost = insurance ? 249 * search.adults : 0;
  const discount = promo ? 500 : 0;
  const total = base + taxes + convenience + insuranceCost + seatCost - discount;
  return (
    <aside className="sb-price-card">
      <h3>Fare summary</h3>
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
