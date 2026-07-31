import { WELCOME_PERKS } from "../constants";
import "../styles/booking-overview.css"

export default function WelcomeOfferCard() {
  return (
    <section className="hgd-card hgd-welcome-offer">
      <div className="hgd-welcome-inner">
        <div className="hgd-welcome-icon">
          <i className="bi bi-gift-fill" />
        </div>
        <div className="hgd-welcome-content">
          <span className="hgd-offer-badge">Welcome Offer</span>
          <h3>Unlock exclusive benefits on this booking</h3>
          <ul>
            {WELCOME_PERKS.map((perk) => (
              <li key={perk}>
                <i className="bi bi-check2" /> {perk}
              </li>
            ))}
          </ul>
        </div>
        <div className="hgd-welcome-code">
          <span>Use code</span>
          <strong>WELCOMETRIP</strong>
        </div>
      </div>
    </section>
  );
}