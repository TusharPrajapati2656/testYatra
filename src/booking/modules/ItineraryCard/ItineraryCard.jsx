import {
  cities,
  stopLabel,
  dateLabel,
  checkinBaggageLabel,
  cabinBaggageLabel,
} from "../../shared/bookingData";
import FlightLogo from "../FlightLogo/FlightLogo";
import "./ItineraryCard.css";

const formatLayover = (mins) => {
  if (!mins) return "";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

// `flight`/`fare`/`label` let this render either leg of a round trip — pass
// them explicitly (e.g. booking.returnFlight/booking.returnFare/"Return")
// for the return leg, otherwise it defaults to the outbound booking.
export default function ItineraryCard({ search, booking, flight, fare, label }) {
  const f = flight || booking.flight;
  const legFare = fare || booking.fare;
  const isReturn = label === "Return";
  const date = isReturn ? search.returnDate : search.departure;
  // Real fare names (e.g. "Saver Fare") already end in "Fare" — only the
  // mock tiers that don't (e.g. "Flexi Plus") need it appended.
  const fareName = legFare?.name || "";
  const fareLabel = /fare$/i.test(fareName) ? fareName : `${fareName} fare`;

  return (
    <section className="sb-review-card">
      <div className="sb-review-title">
        <div>
          <span>
            {f.from} <i className="bi bi-arrow-right" /> {f.to}
          </span>
          <small>
            {label ? `${label} - ` : ""}
            {dateLabel(date, {
              weekday: "short",
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}{" "}
            · {stopLabel(f.stops)}
          </small>
        </div>
        <div className="sb-review-badges">
          {f.onlineRefundAllowed !== undefined && (
            <em
              className={`sb-refund-badge ${
                f.onlineRefundAllowed ? "sb-refund-badge--free" : "sb-refund-badge--fees"
              }`}
            >
              {f.onlineRefundAllowed ? "Free Cancellation" : "Cancellation Fees Apply"}
            </em>
          )}
          <em>{fareLabel}</em>
        </div>
      </div>

      <div className="sb-itinerary">
        <FlightLogo flight={f} />
        <div className="sb-itin-sector">
          <b className="sb-itin-time">{f.depart}</b>
          <small className="sb-itin-date">
            {dateLabel(date, { day: "2-digit", month: "short" })}
          </small>
          <small className="sb-itin-city">
            {cities.find((c) => c.code === f.from)?.city || f.from}
          </small>
          <small className="sb-itin-code">{f.from}</small>
        </div>
        <div className="sb-duration">
          <small>{isReturn ? "Return" : "Going"}</small>
          <span>
            <i className="bi bi-airplane-fill" />
          </span>
          <small>{f.duration}</small>
          {f.stopDetails?.length > 0 && (
            <div className="sb-itinerary-stops">
              {f.stopDetails.map((s, idx) => (
                <div className="sb-itinerary-stop" key={idx}>
                  <span>
                    {s.cityName || s.airport} ({s.airport})
                    {s.layoverMins ? ` · ${formatLayover(s.layoverMins)} layover` : ""}
                  </span>
                  <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="sb-itin-sector">
          <b className="sb-itin-time">{f.arrive}</b>
          <small className="sb-itin-date">
            {dateLabel(date, { day: "2-digit", month: "short" })}
          </small>
          <small className="sb-itin-city">
            {cities.find((c) => c.code === f.to)?.city || f.to}
          </small>
          <small className="sb-itin-code">{f.to}</small>
        </div>
      </div>

      <div className="sb-inclusions">
        <span>
          <i className="bi bi-backpack2" /> Cabin Baggage {cabinBaggageLabel(legFare)}
        </span>
        <span>
          <i className="bi bi-suitcase2" /> Check-in Baggage {checkinBaggageLabel(legFare)}
        </span>
        <span>
          <i className="bi bi-cup-hot" />{" "}
          Meal {legFare.id === "comfort" ? "Included" : "Chargeable"}
        </span>
      </div>
    </section>
  );
}
