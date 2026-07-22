import { Navigate, useNavigate } from "react-router-dom";
import Barcode from "react-barcode";
import {
  cities,
  dateLabel,
  getFlightSectors,
} from "../../shared/bookingData";
import logoDark from "../../../assets/images/logo/logo-dark.png";
import "./Ticket.css";

export default function Ticket({
  search,
  booking,
  travellers,
  contact,
  confirmation,
  selectedSeats,
}) {
  const navigate = useNavigate();
  if (!booking.flight || !confirmation) return <Navigate to="/" replace />;

  const f = booking.flight;
  const sectors = getFlightSectors(search);
  const pnrNumber = confirmation.pnr;
  const seatLabels = selectedSeats?.length
    ? selectedSeats.map((seat) => seat.id || seat).join(", ")
    : "Not selected";
  const passengerName =
    travellers && travellers.length > 0
      ? `${travellers[0].title || "MR"} ${travellers[0].first || "Guest"} ${
          travellers[0].last || "Traveller"
        }`
      : "MR Guest Traveller";

  const cityName = (code) => cities.find((city) => city.code === code)?.city || code;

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
        {sectors.map((sector, index) => (
          <section className="ticket-copy" key={sector.id}>
            <div className="ticket-header-strip">
              <div className="ticket-brand-line">
                <img src={logoDark} alt="YatraB2B" />
                <div>
                  <div className="airline-title">{f.airline || "Airline"}</div>
                  <small>{sector.label} ticket</small>
                </div>
              </div>
               <div className="pnr-box">
                <div>
                  PNR/Booking Ref: <b>{pnrNumber}-{index + 1}</b>
                </div>
                {confirmation.isRoundtrip && index === 1 && confirmation.returnPnr && (
                  <div className="sb-return-pnr">Return PNR: {confirmation.returnPnr}</div>
                )}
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
                  {sector.from}-{sector.to}
                </b>
              </div>
              <div className="matrix-col">
                <small>Seat</small>
                <b>{seatLabels}</b>
              </div>
              <div className="matrix-col">
                <small>Ticket</small>
                <b>
                  {index + 1} of {sectors.length}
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
                  <b>{cityName(sector.from)}</b>
                  <p>
                    {sector.from} - Terminal {f.depTerminal || "T1"}
                  </p>
                  <span className="time-stamp">
                    {f.depart || "--:--"}, {dateLabel(sector.date)}
                  </span>
                </div>

                <div className="duration-center">
                  <span>{f.duration || "--"}</span>
                </div>

                <div className="route-point route-point-right">
                  <h4>Arriving</h4>
                  <b>{cityName(sector.to)}</b>
                  <p>
                    {sector.to} - Terminal {f.arrTerminal || "T1"}
                  </p>
                  <span className="time-stamp">
                    {f.arrive || "--:--"}, {dateLabel(sector.date)}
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
                      {sector.from} - {sector.to}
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
                value={`${pnrNumber}-${index + 1}`}
                format="CODE128"
                width={1.5}
                height={45}
                displayValue
                fontSize={12}
                margin={0}
              />
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
