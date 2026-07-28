import {
  cities,
  stopLabel,
  dateLabel,
  getFlightSectors,
} from "../../shared/bookingData";
import FlightLogo from "../FlightLogo/FlightLogo";
import "./ItineraryCard.css";

export default function ItineraryCard({ search, booking }) {
  const f = booking.flight;
  const sectors = getFlightSectors(search);
  // Real fare names (e.g. "Saver Fare") already end in "Fare" — only the
  // mock tiers that don't (e.g. "Flexi Plus") need it appended.
  const fareName = booking.fare?.name || "";
  const fareLabel = /fare$/i.test(fareName) ? fareName : `${fareName} fare`;

  return (
    <section className="sb-review-card">
      <div className="sb-review-title">
        <div>
          <span>
            {sectors[0].from} <i className="bi bi-arrow-right" />{" "}
            {sectors[sectors.length - 1].to}
          </span>
          <small>
            {dateLabel(sectors[0].date, {
              weekday: "short",
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}{" "}
            - {sectors.length} sector{sectors.length > 1 ? "s" : ""} -{" "}
            {stopLabel(f.stops)}
          </small>
        </div>
        <em>{fareLabel}</em>
      </div>

      {sectors.map((sector) => (
        <div className="sb-itinerary" key={sector.id}>
          <FlightLogo flight={f} />
          <div>
            <div className="sb-sector-date">
              {dateLabel(sector.date, { day: "2-digit", month: "short" })}
            </div>
            <div className="sb-sector-time">
              <b>{f.depart}</b>
              <small>
                {cities.find((c) => c.code === sector.from)?.city || sector.from}
                {f.depTerminal ? ` - ${f.depTerminal}` : ""}
              </small>
            </div>
          </div>
          <div className="sb-duration">
            <small>{sector.label}</small>
            <span>
              <i className="bi bi-airplane-fill" />
            </span>
            <small>{f.duration}</small>
          </div>
          <div>
            <div className="sb-sector-date">
              {dateLabel(sector.date, { day: "2-digit", month: "short" })}
            </div>
            <div className="sb-sector-time">
              <b>{f.arrive}</b>
              <small>
                {cities.find((c) => c.code === sector.to)?.city || sector.to}
                {f.arrTerminal ? ` - ${f.arrTerminal}` : ""}
              </small>
            </div>
          </div>
        </div>
      ))}

      <div className="sb-inclusions">
        <span>
          <i className="bi bi-backpack2" /> Cabin 7 kg
        </span>
        <span>
          <i className="bi bi-suitcase2" /> Check-in{" "}
          {booking.fare.id === "value"
            ? 15
            : booking.fare.id === "flex"
              ? 20
              : 25}{" "}
          kg
        </span>
        <span>
          <i className="bi bi-cup-hot" />{" "}
          {booking.fare.id === "comfort" ? "Meal included" : "Meal chargeable"}
        </span>
      </div>
    </section>
  );
}
