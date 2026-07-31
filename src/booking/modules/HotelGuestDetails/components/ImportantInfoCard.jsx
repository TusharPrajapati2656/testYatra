import { IMPORTANT_INFO } from "../constants";
import "../styles/booking-overview.css"

export default function ImportantInfoCard() {
  return (
    <section className="hgd-card hgd-info-card">
      <div className="hgd-card-head">
        <div className="hgd-card-head-icon hgd-icon-amber">
          <i className="bi bi-info-circle-fill" />
        </div>
        <div>
          <h2>Important Information</h2>
          <p>Please read before proceeding</p>
        </div>
      </div>
      <ul className="hgd-info-list">
        {IMPORTANT_INFO.map(({ icon, text }) => (
          <li key={icon}>
            <i className={`bi ${icon}`} />
            {text}
          </li>
        ))}
      </ul>
    </section>
  );
}