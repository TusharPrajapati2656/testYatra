import React from "react";
import {
  FaShieldAlt,
  FaUserTie,
  FaBolt,
  FaTags,
  FaHeadset,
  FaCheckCircle,
} from "react-icons/fa";

import "./WhyChooseUs.css";

const features = [
  {
    id: 1,
    icon: <FaShieldAlt />,
    title: "100% Secure Visa Process",
    description:
      "Your documents and personal information are protected with enterprise-grade security throughout the visa application process.",
    accent: "#2563EB",
  },
  {
    id: 2,
    icon: <FaUserTie />,
    title: "Visa Experts Assistance",
    description:
      "Experienced visa consultants guide you at every step to improve accuracy and maximize approval chances.",
    accent: "#7C3AED",
  },
  {
    id: 3,
    icon: <FaBolt />,
    title: "Fast Processing",
    description:
      "Quick document verification and streamlined workflows help you receive your visa without unnecessary delays.",
    accent: "#F97316",
  },
  {
    id: 4,
    icon: <FaTags />,
    title: "Transparent Pricing",
    description:
      "No hidden charges. View complete visa fees and service charges before making your payment.",
    accent: "#16A34A",
  },
  {
    id: 5,
    icon: <FaHeadset />,
    title: "24×7 Customer Support",
    description:
      "Our support specialists are available round the clock via phone, email and chat whenever you need assistance.",
    accent: "#0891B2",
  },
  {
    id: 6,
    icon: <FaCheckCircle />,
    title: "High Visa Approval Rate",
    description:
      "Accurate documentation and professional review help thousands of travellers receive successful visa approvals.",
    accent: "#D97706",
  },
];

function FeatureCard({ feature }) {
  return (
    <article
      className="why-card"
      style={{ "--accent-color": feature.accent }}
    >
      <div className="why-card__icon-wrapper">
        <div className="why-card__icon">
          {feature.icon}
        </div>
      </div>

      <div className="why-card__content">
        <h3 className="why-card__title">
          {feature.title}
        </h3>

        <p className="why-card__description">
          {feature.description}
        </p>
      </div>
    </article>
  );
}

export default function WhyChooseUs() {
  return (
    <section className="why-choose-us">
      <div className="why-choose-us__container">

        <header className="why-choose-us__header">

          <span className="why-choose-us__badge">
            Why Choose Us
          </span>

          <h2 className="why-choose-us__heading">
            Trusted Visa Experts For Your International Journey
          </h2>

          <p className="why-choose-us__subtitle">
            From expert guidance and secure document handling to transparent
            pricing and fast processing, we simplify every step of your visa
            application with a customer-first approach.
          </p>

        </header>

        <div className="why-choose-us__grid">
          {features.map((feature) => (
            <FeatureCard
              key={feature.id}
              feature={feature}
            />
          ))}
        </div>

      </div>
    </section>
  );
}