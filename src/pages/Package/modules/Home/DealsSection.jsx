import { useNavigate } from "react-router-dom";
import "./DealsSection.css";

const DEALS = [
  {
    id: "early-bird",
    theme: "blue",
    badge: "Limited Time",
    icon: "bi-alarm",
    title: "Early Bird Offers",
    desc: "Book 60 days in advance and save up to 30% on international packages.",
    cta: "Grab the Deal",
  },
  {
    id: "honeymoon",
    theme: "orange",
    badge: "Couples Special",
    icon: "bi-heart-fill",
    title: "Honeymoon Specials",
    desc: "Romantic getaways with candlelight dinners and a complimentary couple spa.",
    cta: "Explore Packages",
  },
  {
    id: "group",
    theme: "dark",
    badge: "6+ Travellers",
    icon: "bi-people-fill",
    title: "Group Getaways",
    desc: "Travelling with friends or family? Unlock exclusive group discounts.",
    cta: "Plan Group Trip",
  },
];

export default function DealsSection({ deals = DEALS }) {
  const navigate = useNavigate();
  return (
    <section className="dls-section">
      <div className="dls-header">
        <h2>Exclusive Deals For You</h2>
        <p>Limited-time offers curated to make your next trip more affordable</p>
      </div>

      <div className="dls-grid">
        {deals.map((deal) => (
          <div key={deal.id} className={`dls-card dls-${deal.theme}`}>
            <i className={`bi ${deal.icon} dls-bg-icon`} aria-hidden="true" />
            <span className="dls-badge">{deal.badge}</span>
            <h3>{deal.title}</h3>
            <p>{deal.desc}</p>
            <button type="button" className="dls-cta" onClick={() => navigate("/packages")}>
              {deal.cta}
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
