import React from "react";
import {
  FaQuoteRight,
  FaStar,
  FaCheckCircle,
  FaPassport,
} from "react-icons/fa";

import "./Testimonials.css";

const testimonials = [
  {
    id: 1,
    name: "Rahul Sharma",
    country: "Canada Tourist Visa",
    avatar:
      "https://i.pravatar.cc/150?img=11",
    rating: 5,
    review:
      "The entire visa process was extremely smooth. The team verified my documents quickly and I received my visa earlier than expected.",
    approved: true,
    verified: true,
  },
  {
    id: 2,
    name: "Priya Mehta",
    country: "UK Visitor Visa",
    avatar:
      "https://i.pravatar.cc/150?img=5",
    rating: 5,
    review:
      "Excellent support from start to finish. Every step was clearly explained and there were absolutely no hidden charges.",
    approved: true,
    verified: true,
  },
  {
    id: 3,
    name: "Amit Verma",
    country: "Australia Student Visa",
    avatar:
      "https://i.pravatar.cc/150?img=15",
    rating: 5,
    review:
      "Their experts reviewed every document carefully. My application was approved on the first attempt without any hassle.",
    approved: true,
    verified: true,
  },
  {
    id: 4,
    name: "Sneha Kapoor",
    country: "Dubai Tourist Visa",
    avatar:
      "https://i.pravatar.cc/150?img=25",
    rating: 5,
    review:
      "Fast processing and great customer support. I was updated regularly throughout the application process.",
    approved: true,
    verified: true,
  },
  {
    id: 5,
    name: "Karan Malhotra",
    country: "Singapore Business Visa",
    avatar:
      "https://i.pravatar.cc/150?img=18",
    rating: 5,
    review:
      "Very professional consultants. They helped me prepare every document correctly which saved a lot of time.",
    approved: true,
    verified: false,
  },
  {
    id: 6,
    name: "Neha Gupta",
    country: "Schengen Visa",
    avatar:
      "https://i.pravatar.cc/150?img=32",
    rating: 5,
    review:
      "Highly recommended. The application process was transparent, secure and completed much faster than I expected.",
    approved: true,
    verified: true,
  },
];

function Rating() {
  return (
    <div className="testimonial-card__rating">
      {[...Array(5)].map((_, index) => (
        <FaStar key={index} />
      ))}
    </div>
  );
}

function TestimonialCard({ testimonial }) {
  return (
    <article className="testimonial-card">

      <FaQuoteRight className="testimonial-card__quote" />

      <div className="testimonial-card__header">

        <img
          src={testimonial.avatar}
          alt={testimonial.name}
          className="testimonial-card__avatar"
        />

        <div className="testimonial-card__user">

          <div className="testimonial-card__name-row">

            <h3 className="testimonial-card__name">
              {testimonial.name}
            </h3>

            {testimonial.verified && (
              <FaCheckCircle className="testimonial-card__verified" />
            )}

          </div>

          <p className="testimonial-card__country">
            <FaPassport />
            {testimonial.country}
          </p>

        </div>

      </div>

      <Rating />

      <p className="testimonial-card__review">
        "{testimonial.review}"
      </p>

      {testimonial.approved && (
        <span className="testimonial-card__badge">
          <FaCheckCircle />
          Visa Approved
        </span>
      )}

    </article>
  );
}

export default function Testimonials() {
  return (
    <section className="testimonials">

      <div className="testimonials__container">

        <header className="testimonials__header">

          <span className="testimonials__badge">
            Testimonials
          </span>

          <h2 className="testimonials__heading">
            What Our Customers Say
          </h2>

          <p className="testimonials__subtitle">
            Thousands of travellers trust our visa experts for a smooth,
            transparent and hassle-free visa application experience.
          </p>

        </header>

        <div className="testimonials__grid">

          {testimonials.map((testimonial) => (
            <TestimonialCard
              key={testimonial.id}
              testimonial={testimonial}
            />
          ))}

        </div>

      </div>

    </section>
  );
}