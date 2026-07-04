import { money } from "../../shared/bookingData";
import "./HotelPriceSummary.css";

export default function HotelPriceSummary({ search, booking, promo = false }) {
  const nights = booking.nights || 1;
  const rooms = search.rooms || 1;
  const base = booking.hotel.price * nights * rooms;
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
