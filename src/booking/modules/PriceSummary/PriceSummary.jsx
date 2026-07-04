import { getTripMultiplier, money } from "../../shared/bookingData";
import "./PriceSummary.css";

export default function PriceSummary({
  search,
  booking,
  insurance = false,
  promo = false,
  seatCost = 0,
}) {
  const tripMultiplier = getTripMultiplier(search);
  const base =
    (booking.flight.price + booking.fare.extra) * search.adults * tripMultiplier;
  const taxes = 899 * search.adults * tripMultiplier;
  const convenience = 349 * tripMultiplier;
  const insuranceCost = insurance ? 249 * search.adults : 0;
  const discount = promo ? 500 : 0;
  const total =
    base + taxes + convenience + insuranceCost + seatCost - discount;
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
