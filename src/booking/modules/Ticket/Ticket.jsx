import { Navigate, useNavigate } from "react-router-dom";
import {
  cities,
  dateLabel,
  getSeatEligibleTravellers,
  checkinBaggageLabel,
  cabinBaggageLabel,
} from "../../shared/bookingData";
import { buildBcbpString } from "../../shared/bcbp";
import { AIRLINE_LOGOS } from "../../../data/airlineLogos";
import BoardingPassBarcode from "./BoardingPassBarcode";
import logoDark from "../../../assets/images/logo/logo-dark.png";
import "./Ticket.css";

export default function Ticket({
  search,
  booking,
  travellers,
  contact,
  confirmation,
  legSelections = {
    outbound: { seats: [], meals: [], baggage: null },
    return: { seats: [], meals: [], baggage: null },
  },
  insurance = false,
  promo = false,
}) {
  const navigate = useNavigate();
  if (!booking.flight || !confirmation) return <Navigate to="/" replace />;

  // No fake fallback — a booking can legitimately still be pending (e.g. a
  // GDS booked-but-queued case), and a made-up PNR would print as if real.
  const pnrNumber = confirmation.pnr || null;
  const isConfirmed = confirmation.status === "confirmed";
  const cityName = (code) => cities.find((city) => city.code === code)?.city || code;
  // Real payment timestamp from the moment the booking was confirmed — not
  // "today", which would silently drift every time this page is reopened.
  const bookedOnDate = confirmation.paidAt
    ? confirmation.paidAt.slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  // Only Adults/Children get their own seat + boarding pass — infants travel
  // on an adult's lap, same filtered+ordered list the seat picker used, so
  // seat.passengerId (1-based) lines up with this array's positions.
  const seatEligible = getSeatEligibleTravellers(travellers);
  const infantTravellers = travellers.filter((t) => t.paxType === "Infant");

  // One printable copy per real leg — outbound always, plus a real return
  // leg (own flight, date, PNR) when this was a round-trip booking.
  const legs = [
    {
      id: "outbound",
      label: "Going",
      flight: booking.flight,
      fare: booking.fare,
      date: search.departure,
      pnr: pnrNumber,
      seats: legSelections.outbound?.seats || [],
      meals: legSelections.outbound?.meals || [],
      baggage: legSelections.outbound?.baggage || null,
    },
  ];
  if (booking.returnFlight) {
    legs.push({
      id: "return",
      label: "Return",
      flight: booking.returnFlight,
      fare: booking.returnFare,
      date: search.returnDate,
      pnr: confirmation.returnPnr || pnrNumber,
      seats: legSelections.return?.seats || [],
      meals: legSelections.return?.meals || [],
      baggage: legSelections.return?.baggage || null,
    });
  }

  return (
    <div className="sb-ticket-page">
      <div className="sb-no-print sb-ticket-actions">
        <h2>Booking Successfully Completed!</h2>
        <button className="sb-primary" onClick={() => window.print()}>
          <i className="bi bi-printer" /> Print Ticket / Save PDF
        </button>
        <button className="sb-outline" onClick={() => navigate("/")}>
          <i className="bi bi-house" /> Back to Home
        </button>
      </div>

      <main className="printable-ticket">
        {legs.map((leg) => {
          const f = leg.flight;

          return (
            <div key={leg.id}>
              {/* A real IATA boarding pass is issued per passenger per leg —
                  every traveller on this booking gets their own copy with
                  their own seat and their own BCBP barcode below. */}
              {seatEligible.map((t, pIdx) => {
                const seat = leg.seats.find((s) => s.passengerId === pIdx + 1);
                const meal = leg.meals.find((m) => m.passengerId === pIdx + 1);
                const passengerName =
                  `${t.title || ""} ${t.first || "Guest"} ${t.last || "Traveller"}`.trim();
                const bcbpValue = buildBcbpString({
                  title: t.title,
                  first: t.first,
                  last: t.last,
                  pnr: leg.pnr,
                  from: f.from,
                  to: f.to,
                  airlineCode: f.code,
                  flightNumber: f.flightNumber,
                  date: leg.date,
                  cabin: search.cabin,
                  seatRow: seat?.row,
                  seatColumn: seat?.column,
                  sequence: pIdx + 1,
                });

                return (
                  <section className="ticket-copy" key={`${leg.id}-${pIdx}`}>
                    <div className="ticket-header-strip">
                      <div className="ticket-brand-line">
                        <img src={logoDark} alt="YatraB2B" />
                        
                      </div>
                      <div className="pnr-box">
                        <div>
                          PNR/Booking Ref: <b>{leg.pnr || "Pending"}</b>
                        </div>
                        <div className={`status-badge ${isConfirmed ? "" : "status-badge--pending"}`}>
                          {isConfirmed ? "Confirmed" : "Pending"}
                        </div>
                      </div>
                    </div>

                    <hr className="ticket-divider" />

                    <div className="ticket-section">
                      <h3>Passenger Information</h3>
                      <div className="passenger-row">
                        <div>
                          <strong>{passengerName}</strong>
                          <span className="ticket-muted"> ({t.paxType || "Adult"})</span>
                        </div>
                        <div>
                          <span>
                            {contact.countryCode || "+91"} {contact.phone || "9999999999"}
                          </span>{" "}
                          | <span>{contact.email || "flight@yatrab2b.com"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="journey-matrix">
                      <div className="matrix-col text-center">
                        <small>Sector</small>
                        <b>
                          {f.from}-{f.to}
                        </b>
                      </div>
                      <div className="matrix-col text-center">
                        <small>Seat</small>
                        <b>{seat ? seat.id : "Not selected"}</b>
                      </div>
                      <div className="matrix-col text-center">
                        <small>Meal</small>
                        <b>{meal ? meal.title : "-"}</b>
                      </div>
                      <div className="matrix-col text-center">
                        <small>Baggage</small>
                        <b>{leg.baggage && leg.baggage.id !== "none" ? leg.baggage.title : "Included only"}</b>
                      </div>
                    </div>

                    <div className="flight-schedule-box">
                      <div className="schedule-row">
                        <div>
                          <span className="flight-badge flight-badge-with-logo">
                            {AIRLINE_LOGOS[f.airline] && (
                              <img
                                src={AIRLINE_LOGOS[f.airline]}
                                alt={f.airline}
                                className="flight-badge-logo"
                              />
                            )}
                            {[f.code, f.flightNumber].filter(Boolean).join(" ") || "Flight"} -{" "}
                            {search.cabin || "Economy"}
                          </span>
                          {search.fareType && (
                            <span className="fare-type-badge">{search.fareType}</span>
                          )}
                          <small className="close-time">
                            Check-in/bag drop closes before departure
                          </small>
                        </div>
                        <div className="ticket-muted">Booked on {dateLabel(bookedOnDate)}</div>
                      </div>

                      <div className="route-details-grid">
                        <div className="route-point">
                          <h4>Departing</h4>
                          <b>{cityName(f.from)}</b>
                          <p>
                            {f.from} - Terminal {f.depTerminal || "T1"}
                          </p>
                          <span className="time-stamp">
                            {f.depart || "--:--"}, {dateLabel(leg.date)}
                          </span>
                        </div>

                        <div className="duration-center">
                          <span>{f.duration || "--"}</span>
                        </div>

                        <div className="route-point route-point-right">
                          <h4>Arriving</h4>
                          <b>{cityName(f.to)}</b>
                          <p>
                            {f.to} - Terminal {f.arrTerminal || "T1"}
                          </p>
                          <span className="time-stamp">
                            {f.arrive || "--:--"}, {dateLabel(leg.date)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="ticket-section">
                      <h3>Baggage Information</h3>
                      <table className="baggage-table">
                        <thead>
                          <tr>
                            <th>S.No</th>
                            <th>Sector</th>
                            <th>Passenger Baggage Details</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>1</td>
                            <td>
                              {f.from} - {f.to}
                            </td>
                            <td>
                              Check-in: {checkinBaggageLabel(leg.fare)} | Cabin:{" "}
                              {cabinBaggageLabel(leg.fare)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {infantTravellers.length > 0 && pIdx === seatEligible.length - 1 && (
                      <div className="ticket-section">
                        <h3>Infant Passenger(s)</h3>
                        <p className="ticket-muted">
                          {infantTravellers
                            .map((inf) =>
                              `${inf.title || ""} ${inf.first || "Infant"} ${inf.last || ""}`.trim(),
                            )
                            .join(", ")}{" "}
                          — travelling on lap, no individual seat or boarding pass.
                        </p>
                      </div>
                    )}

                    <div className="meta-footer-info">
                      <p className="utc-note">
                        Carry a valid government ID. Timings are shown in local time.
                      </p>
                      <BoardingPassBarcode value={bcbpValue} />
                    </div>
                  </section>
                );
              })}
            </div>
          );
        })}

        {/* Booking-level information — shown once for the whole booking
            rather than repeated on every passenger's boarding-pass copy
            above. Only real, already-tracked data: no invented loyalty
            programs, payment-method breakdowns, or ticket numbers the
            backend doesn't actually return. */}
        <section className="ticket-copy ticket-summary-block">
          <div className="ticket-section">
            <h3>Payment Information</h3>
            <div className="payment-info-grid">
              <div>
                <small>Total amount paid</small>
                <b>₹{Number(confirmation.total ?? 0).toLocaleString("en-IN")}</b>
              </div>
              <div>
                <small>Booking reference</small>
                <b>{confirmation.bookingId || "-"}</b>
              </div>
              <div>
                <small>Payment status</small>
                <b className={confirmation.status === "confirmed" ? "" : "pending-text"}>
                  {confirmation.status === "confirmed" ? "Confirmed" : "Pending"}
                </b>
              </div>
            </div>
            {promo && (
              <p className="ticket-muted promo-applied-note">
                <i className="bi bi-check-circle-fill" /> A promo discount was applied to this booking.
              </p>
            )}
          </div>

          {insurance && (
            <div className="ticket-section">
              <h3>Travel Insurance</h3>
              <p className="ticket-muted">
                Travel insurance was purchased with this booking. Claim details will be shared
                separately by the insurance provider.
              </p>
            </div>
          )}

          <div className="ticket-section">
            <h3>Important Travel Information</h3>
            <ul className="travel-info-list">
              <li>
                <b>Boarding pass:</b> once web check-in is completed, your boarding pass is
                usually available within a few hours of departure.
              </li>
              <li>
                <b>Baggage:</b> carry no more than 1 check-in bag and 1 hand bag per passenger
                within the allowance shown above — airlines may levy extra charges otherwise.
              </li>
              <li>
                <b>Valid ID required:</b> carry a valid government photo ID (Aadhaar, Passport,
                PAN, Driving Licence, or Voter ID) for airport check-in and security.
              </li>
              <li>
                <b>Reporting time:</b> check-in counters typically close 45-60 minutes before
                departure — late arrivals may be denied boarding.
              </li>
            </ul>
          </div>

          <div className="ticket-section">
            <h3>Items Not Allowed Onboard</h3>
            <p className="ticket-muted prohibited-items-row">
              Lighters &amp; matchsticks, flammable liquids/gas, toxic or corrosive substances,
              pepper spray, e-cigarettes, infectious or radioactive materials, and explosives are
              not permitted in cabin or check-in baggage. Power banks and loose lithium batteries
              must be carried in hand baggage only.
            </p>
          </div>

          <div className="ticket-section">
            <h3>Need Help?</h3>
            <div className="contact-us-row">
              <a href="tel:+9118001234567" className="ticket-muted">
                <i className="bi bi-telephone-fill" /> +91 1800 123 4567
              </a>
              <a href="mailto:support@yatrab2b.com" className="ticket-muted">
                <i className="bi bi-envelope-fill" /> support@yatrab2b.com
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
