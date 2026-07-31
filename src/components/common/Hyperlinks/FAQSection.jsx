import React from "react";
import { faqData } from "./faqData";
import "./FAQSection.css";

/* ==========================================================================
   FAQSection Component
   Renders a 2-column grid section displaying common hotel booking questions.
   ========================================================================== */

export default function FAQSection() {
  return (
    <section className="faq-section" aria-labelledby="faq-section-heading">
      <div className="faq-section__container">
        {/* Section Header */}
        <header className="faq-section__header">
          <span className="faq-section__badge">Got Questions?</span>
          <h2 id="faq-section-heading" className="faq-section__title">
            Frequently Asked Questions
          </h2>
          <p className="faq-section__subtitle">
            Everything you need to know about booking hotels and managing stays on YatraB2B.
          </p>
        </header>

        {/* 2-Column Grid Layout */}
        <div className="faq-section__grid">
          {faqData.map((item) => (
            <article key={item.id} className="faq-card">
              <div className="faq-card__icon-wrap" aria-hidden="true">
                <i className="bi bi-question-circle-fill" />
              </div>
              <div className="faq-card__content">
                <h3 className="faq-card__question">{item.question}</h3>
                <p className="faq-card__answer">{item.answer}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}