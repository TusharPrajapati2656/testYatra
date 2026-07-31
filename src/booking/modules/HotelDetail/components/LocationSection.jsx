import { DEFAULT_NEARBY } from "../constants";

export default function LocationSection({ hotel }) {
  return (
    <section className="sb-hd-section" id="location">
      <h3>Location & Nearby Places</h3>
      <div className="sb-hd-location-layout">
        <div className="sb-hd-location-left">
          <h4>
            <i className="bi bi-geo-alt-fill" /> Hotel Address
          </h4>
          <p>{hotel.address}</p>
          <hr />
          <h4>Key Transit & Landmarks</h4>
          <ul className="sb-hd-nearby-list">
            {DEFAULT_NEARBY.map((n) => (
              <li key={n.text}>
                <i className={`bi ${n.icon}`} /> {n.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="sb-hd-location-right">
          <div className="sb-hd-map-placeholder">
            <i className="bi bi-map-fill" />
            <p>Map View for {hotel.name}</p>
            <small>{hotel.address}</small>
          </div>
        </div>
      </div>
    </section>
  );
}