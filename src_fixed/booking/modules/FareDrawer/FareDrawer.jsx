import { airlines, fareOptions, fareServiceRows, money } from "../../shared/bookingData";
import "./FareDrawer.css";

export default function FareDrawer({
  flight,
  selectedFare,
  setSelectedFare,
  onClose,
  onContinue,
  travellers,
  from,
  to,
}) {
  if (!flight) return null;
  const selectedIndex = fareOptions.findIndex(
    (fare) => fare.id === selectedFare,
  );
  const total = (flight.price + fareOptions[selectedIndex].extra) * travellers;
  return (
    <div className="sb-modal-backdrop" onMouseDown={onClose}>
      <div className="sb-fare-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="sb-modal-head">
          <h2>Fare Options</h2>
          <button onClick={onClose} aria-label="Close">
            <i className="bi bi-x-lg" />
          </button>
        </div>
        <div className="sb-fare-flight-strip">
          <b>ONWARD</b>
          <span className="sb-fare-airline-mark">
            {airlines[flight.airline].code}
          </span>
          <strong>
            {flight.no} &nbsp; {from} → {to} &nbsp; {flight.depart} -{" "}
            {flight.arrive}
          </strong>
        </div>
        <div className="sb-fare-scroll">
          <div className="sb-fare-compare">
            <div className="sb-service-title">Services</div>
            {fareOptions.map((fare) => (
              <button
                key={fare.id}
                className={`sb-fare-column-head ${selectedFare === fare.id ? "selected" : ""}`}
                onClick={() => setSelectedFare(fare.id)}
              >
                <i
                  className={`bi ${selectedFare === fare.id ? "bi-record-circle-fill" : "bi-circle"}`}
                />
                <span>
                  <strong>{money(flight.price + fare.extra)}</strong>
                  <small>{fare.name}</small>
                </span>
              </button>
            ))}
            {fareServiceRows.map((row) => (
              <div className="sb-fare-row" key={row.label}>
                <div className="sb-service-label">
                  <i className={`bi ${row.icon}`} />
                  <span>
                    <b>{row.label}</b>
                    {row.note && <small>{row.note}</small>}
                  </span>
                </div>
                {row.values.map((value, index) => (
                  <button
                    key={index}
                    className={`sb-fare-cell ${selectedIndex === index ? "selected" : ""}`}
                    onClick={() => setSelectedFare(fareOptions[index].id)}
                  >
                    {value.split("|").map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <p className="sb-fare-important">
            <b>Important:</b> Details are based on information provided by the
            airline. Fees apply per traveller and exclude the service fee.
          </p>
        </div>
        <div className="sb-modal-foot">
          <span>
            <b>{money(total)}</b> /{" "}
            {travellers > 1 ? `${travellers} adults` : "adult"}
          </span>
          <button className="sb-primary" onClick={onContinue}>
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}
