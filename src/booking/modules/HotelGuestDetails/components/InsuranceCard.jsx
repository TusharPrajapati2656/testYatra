import { money } from "../../../shared/bookingData";
import { INSURANCE_PER_NIGHT, INSURANCE_PERKS } from "../constants";
import "../styles/guest-form.css";

export default function InsuranceCard({
  selected,
  onToggle,
  nights,
}) {
  return (
    <section className="hgd-card hgd-insurance">
      <div className="hgd-card-head">
        <div className="hgd-card-head-icon hgd-icon-green">
          <i className="bi bi-shield-fill-check" />
        </div>
        <div>
          <h2>Secure your trip</h2>
          <p>Travel insurance for peace of mind</p>
        </div>
      </div>

      <label className={`hgd-insurance-card ${selected ? "is-selected" : ""}`}>
        <div className="hgd-insurance-left">
          <input
            type="checkbox"
            checked={selected}
            onChange={(e) => onToggle(e.target.checked)}
          />
          <div>
            <strong>Trip Protection Plan</strong>
            <p>
              Cover for medical emergencies, trip cancellation, baggage delay
              &amp; more. Covers all guests on this booking.
            </p>
            <ul className="hgd-insurance-perks">
              {INSURANCE_PERKS.map((perk) => (
                <li key={perk}>
                  <i className="bi bi-check2" /> {perk}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="hgd-insurance-price">
          <span className="hgd-ins-amount">
            {money(INSURANCE_PER_NIGHT * nights)}
          </span>
          <small>
            for {nights} night{nights > 1 ? "s" : ""}
          </small>
        </div>
      </label>
    </section>
  );
}