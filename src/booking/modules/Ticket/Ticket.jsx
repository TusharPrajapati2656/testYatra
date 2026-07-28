import { Navigate, useNavigate } from "react-router-dom";
import Barcode from "react-barcode";
import { cities, dateLabel } from "../../shared/bookingData";
import logoDark from "../../../assets/images/logo/logo-dark.png";
import "./Ticket.css";

const seatLabelsOf = (seats) =>
  seats?.length ? seats.map((seat) => seat.id || seat).join(", ") : "Not selected";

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
}) {
  const navigate = useNavigate();
  if (!booking.flight || !confirmation) return <Navigate to="/" replace />;

  const pnrNumber = confirmation.pnr || "MCPIMQ";
  const passengerName =
    travellers && travellers.length > 0
      ? `${travellers[0].title || "MR"} ${travellers[0].first || "Guest"} ${
          travellers[0].last || "Traveller"
        }`
      : "MR Guest Traveller";

  const cityName = (code) => cities.find((city) => city.code === code)?.city || code;

  // One printable copy per real leg — outbound always, plus a real return
  // leg (own flight, date, PNR) when this was a round-trip booking.
  const legs = [
    {
      id: "outbound",
      label: "Going",
      flight: booking.flight,
      date: search.departure,
      pnr: pnrNumber,
      seatLabels: seatLabelsOf(legSelections.outbound?.seats),
    },
  ];
  if (booking.returnFlight) {
    legs.push({
      id: "return",
      label: "Return",
      flight: booking.returnFlight,
      date: search.returnDate,
      pnr: confirmation.returnPnr || pnrNumber,
      seatLabels: seatLabelsOf(legSelections.return?.seats),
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
        {legs.map((leg, index) => {
          const f = leg.flight;
          return (
            <section className="ticket-copy" key={leg.id}>
              <div className="ticket-header-strip">
                <div className="ticket-brand-line">
                  <img src={logoDark} alt="YatraB2B" />
                  <div>
                    <div className="airline-title">{f.airline || "Airline"}</div>
                    <small>{leg.label} ticket</small>
                  </div>
                </div>
                <div className="pnr-box">
                  <div>
                    PNR/Booking Ref: <b>{leg.pnr}</b>
                  </div>
                  <div className="status-badge">Confirmed</div>
                </div>
              </div>

              <hr className="ticket-divider" />

              <div className="ticket-section">
                <h3>Passenger Information</h3>
                <div className="passenger-row">
                  <div>
                    <strong>{passengerName}</strong>
                    <span className="ticket-muted"> (Adult)</span>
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
                <div className="matrix-col">
                  <small>Sector</small>
                  <b>
                    {f.from}-{f.to}
                  </b>
                </div>
                <div className="matrix-col">
                  <small>Seat</small>
                  <b>{leg.seatLabels}</b>
                </div>
                <div className="matrix-col">
                  <small>Ticket</small>
                  <b>
                    {index + 1} of {legs.length}
                  </b>
                </div>
              </div>

              <div className="flight-schedule-box">
                <div className="schedule-row">
                  <div>
                    <span className="flight-badge">
                      {f.no || f.code || "Flight"} - {search.cabin || "Economy"}
                    </span>
                    <small className="close-time">
                      Check-in/bag drop closes before departure
                    </small>
                  </div>
                  <div className="ticket-muted">
                    Booked on {dateLabel(new Date().toISOString().slice(0, 10))}
                  </div>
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
                      <td>Check-in: 15KG | Cabin: 7KG</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="meta-footer-info">
                <p className="utc-note">
                  Carry a valid government ID. Timings are shown in local time.
                </p>
                <Barcode
                  value={leg.pnr}
                  format="CODE128"
                  width={1.5}
                  height={45}
                  displayValue
                  fontSize={12}
                  margin={0}
                />
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
