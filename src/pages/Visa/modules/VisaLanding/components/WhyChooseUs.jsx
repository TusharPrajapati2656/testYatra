import PropTypes from "prop-types";
import { whyChooseUsData } from "./whyChooseUsData";
import "./WhyChooseUs.css";

function FeatureCard({ feature }) {
  return (
    <article className="why-card">
      <span className="why-card__icon" aria-hidden="true">
        {feature.icon}
      </span>
      <h3 className="why-card__title">{feature.title}</h3>
    </article>
  );
}

FeatureCard.propTypes = {
  feature: PropTypes.shape({
    id: PropTypes.number.isRequired,
    icon: PropTypes.element.isRequired,
    title: PropTypes.string.isRequired,
  }).isRequired,
};

export default function WhyChooseUs({ pageType = "visa" }) {
  const data = whyChooseUsData[pageType] ?? whyChooseUsData.visa;

  return (
    <section className="why-choose-us" aria-labelledby="why-choose-us-heading">
      <header className="why-choose-us__header">
        <span className="why-choose-us__badge">{data.badge}</span>
        <h2 id="why-choose-us-heading" className="why-choose-us__heading">
          {data.heading}
        </h2>
        {data.subtitle && (
          <p className="why-choose-us__subtitle">{data.subtitle}</p>
        )}
      </header>

      <div className="why-choose-us__grid">
        {data.features.map((feature) => (
          <FeatureCard key={feature.id} feature={feature} />
        ))}
      </div>
    </section>
  );
}

WhyChooseUs.propTypes = {
  pageType: PropTypes.oneOf(["visa", "flights", "hotels", "packages", "cabs"]),
};