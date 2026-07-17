import React from "react";
import PropTypes from "prop-types";
import { whyChooseUsData } from "./whyChooseUsData";
import "./WhyChooseUs.css";

function FeatureCard({ feature }) {
  return (
    <article className="why-card" style={{ "--accent-color": feature.accent }}>
      <div className="why-card__icon-wrapper">
        <i className="why-card__icon">{feature.icon}</i>
        <h3 className="why-card__title">{feature.title}</h3>
      </div>
    </article>
  );
}

FeatureCard.propTypes = {
  feature: PropTypes.shape({
    id: PropTypes.number.isRequired,
    icon: PropTypes.element.isRequired,
    title: PropTypes.string.isRequired,
    accent: PropTypes.string,
  }).isRequired,
};

export default function WhyChooseUs({ pageType = "visa" }) {
  // Graceful configuration resolution matching the vertical key
  const currentPageData = whyChooseUsData[pageType] || whyChooseUsData.visa;

  return (
    <section className="why-choose-us">
      <div className="why-choose-us__container">
        <header className="why-choose-us__header">
          <span className="why-choose-us__badge">
            {currentPageData.badge}
          </span>

          <h2 className="why-choose-us__heading">
            {currentPageData.heading}
          </h2>

          <p className="why-choose-us__subtitle">
            {currentPageData.subtitle}
          </p>
        </header>

        <div className="why-choose-us__grid">
          {currentPageData.features.map((feature) => (
            <FeatureCard key={feature.id} feature={feature} />
          ))}
        </div>
      </div>
    </section>
  );
}

WhyChooseUs.propTypes = {
  pageType: PropTypes.oneOf(["visa", "flights", "hotels", "packages", "cabs"]),
};