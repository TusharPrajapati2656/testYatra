import React from 'react';
import './HotelBottom.css';

// Mock Data for Offers Carousel
const OFFERS_DATA = [
  {
    id: 'offer-1',
    badge: 'EARLY BIRD OFFER',
    title: 'Up to 20% Off',
    subtitle: 'Book early & save more',
    ctaText: 'Book Now',
    bgClass: 'bg-early-bird',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=400&q=80',
    imgAlt: 'Luxury hotel room with ocean view'
  },
  {
    id: 'offer-2',
    badge: 'WEEKEND GETAWAY',
    title: 'Extra 10% Off',
    subtitle: 'On stays this weekend',
    ctaText: 'Explore Now',
    bgClass: 'bg-weekend',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80',
    imgAlt: 'Hammock on a tropical beach'
  },
  {
    id: 'offer-3',
    badge: 'MEMBER EXCLUSIVE',
    title: 'Extra ₹800 Off',
    subtitle: 'On select hotels',
    ctaText: 'Join Now',
    bgClass: 'bg-member',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80',
    imgAlt: 'Heritage palace hotel resort'
  }
];

// Mock Data for Value Props
const VALUE_PROPS = [
  {
    id: 'prop-1',
    icon: '🛡️',
    title: 'Best Price Guarantee',
    description: "Find a lower price? We'll match it."
  },
  {
    id: 'prop-2',
    icon: '✅',
    title: 'Free Cancellation',
    description: 'On most of the hotels'
  },
  {
    id: 'prop-3',
    icon: '⚡',
    title: 'Instant Confirmation',
    description: 'Get instant booking confirmation'
  },
  {
    id: 'prop-4',
    icon: '📞',
    title: '24/7 Support',
    description: "We're here to help you"
  }
];

// Mock Data for Destinations
const DESTINATIONS = [
  { id: 'dest-1', name: 'Goa', price: '1,299', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=300&q=80' },
  { id: 'dest-2', name: 'Manali', price: '2,199', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=300&q=80' },
  { id: 'dest-3', name: 'Jaipur', price: '1,599', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=300&q=80' },
  { id: 'dest-4', name: 'Udaipur', price: '1,699', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=300&q=80' },
  { id: 'dest-5', name: 'Kerala', price: '1,499', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=300&q=80' }
];

export default function HotelBottom() {
  return (
    <main className="dashboard-container">
      {/* SECTION 1: Offers Carousel Area */}
      <section className="section-offers" aria-labelledby="offers-heading">
        <header className="section-header">
          <div>
            <h2 id="offers-heading" className="section-title">Explore. Stay. Save More.</h2>
            <p className="section-subtitle">Handpicked offers for your next getaway</p>
          </div>
          <a href="#all-offers" className="view-all-link">View all offers &rsaquo;</a>
        </header>

        <div className="offers-grid">
          {OFFERS_DATA.map((offer) => (
            <article key={offer.id} className={`offer-card ${offer.bgClass}`}>
              <div className="offer-content">
                <span className="offer-badge">{offer.badge}</span>
                <h3 className="offer-title">{offer.title}</h3>
                <p className="offer-desc">{offer.subtitle}</p>
                <button type="button" className="offer-btn">{offer.ctaText}</button>
              </div>
              <div className="offer-image-wrapper">
                <img src={offer.image} alt={offer.imgAlt} loading="lazy" />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 2: Value Propositions */}
      <section className="value-props-bar" aria-label="Our Guarantees">
        {VALUE_PROPS.map((prop) => (
          <div key={prop.id} className="prop-item">
            <span className="prop-icon" aria-hidden="true">{prop.icon}</span>
            <div className="prop-text">
              <h4 className="prop-title">{prop.title}</h4>
              <p className="prop-desc">{prop.description}</p>
            </div>
          </div>
        ))}
      </section>

      {/* SECTION 3: Top Destinations */}
      <section className="section-destinations" aria-labelledby="destinations-heading">
        <header className="section-header">
          <div>
            <h2 id="destinations-heading" className="section-title">Top Destinations</h2>
            <p className="section-subtitle">Handpicked stays in popular destinations</p>
          </div>
          <a href="#all-destinations" className="view-all-link">View all</a>
        </header>

        <div className="destinations-grid">
          {DESTINATIONS.map((dest) => (
            <a href={`#${dest.name.toLowerCase()}`} key={dest.id} className="dest-card">
              <img src={dest.image} alt={`Stays in ${dest.name}`} loading="lazy" className="dest-img" />
              <div className="dest-overlay">
                <h3 className="dest-name">{dest.name}</h3>
                <p className="dest-price">From ₹{dest.price}/night</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* SECTION 4: Member Benefits Banner */}
      <footer className="benefits-banner">
        <div className="benefits-left">
          <div className="benefits-icon" aria-hidden="true">⭐</div>
          <div className="benefits-text">
            <h3 className="benefits-title">YatraB2B Member Benefits</h3>
            <p className="benefits-desc">Join now and unlock exclusive deals & discounts</p>
          </div>
        </div>
        <button type="button" className="benefits-btn">Know More &rsaquo;</button>
      </footer>
    </main>
  );
}