import React from "react";
import { useNavigate } from "react-router-dom";
import { cities } from "../../shared/bookingData";
import "./TopDestinations.css";

const destinations = [
  {
    id: 1,
    name: "Goa",
    price: "₹1,299",
    image: "https://picsum.photos/id/1015/400/240",
    desc: "One way",
  },
  {
    id: 2,
    name: "Manali",
    price: "₹2,199",
    image: "https://picsum.photos/id/1016/400/240",
    desc: "One way",
  },
  {
    id: 3,
    name: "Jaipur",
    price: "₹1,599",
    image: "https://picsum.photos/id/1018/400/240",
    desc: "One way",
  },
  {
    id: 4,
    name: "Udaipur",
    price: "₹1,699",
    image: "https://picsum.photos/id/1020/400/240",
    desc: "One way",
  },
  {
    id: 5,
    name: "Kerala",
    price: "₹1,499",
    image: "https://picsum.photos/id/1033/400/240",
    desc: "One way",
  },
];

const TopDestinations = ({ search, setSearch }) => {
  const navigate = useNavigate();

  const goToDestination = (name) => {
    const match = cities.find((c) => c.city.toLowerCase().includes(name.toLowerCase()));
    if (match && setSearch) {
      setSearch({ ...search, to: match.code });
    }
    navigate("/flights");
  };

  return (
    <section className="top-destinations-section">
      {/* Top Destinations */}
      <div className="destinations-header">
        <div>
          <div>
            <h2 className="section-title">Top Destinations</h2>
            <p className="section-subtitle">
              Explore the most loved destinations around the world
            </p>
          </div>
        </div>
        <a
          href="/flights"
          className="view-all-link"
          onClick={(e) => {
            e.preventDefault();
            navigate("/flights");
          }}
        >
          View all destinations →
        </a>
      </div>

      <div className="destinations-grid">
        {destinations.map((dest) => (
          <div
            key={dest.id}
            className="destination-card"
            role="button"
            tabIndex={0}
            onClick={() => goToDestination(dest.name)}
            onKeyDown={(e) => e.key === "Enter" && goToDestination(dest.name)}
          >
            <div className="destination-image">
              <img src={dest.image} alt={dest.name} />
              <button
                type="button"
                className="arrow-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  goToDestination(dest.name);
                }}
                aria-label={`Search flights to ${dest.name}`}
              >
                →
              </button>
            </div>
            <div className="destination-info">
              <h3 className="destination-name">{dest.name}</h3>
              <p className="destination-price">
                From {dest.price} <span>/one way</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Social Proof */}
      <div className="social-proof">
        <div className="trust-row">
          <div className="users-icon">👥</div>
          <span>Trusted by 10M+ travellers</span>
        </div>
        <div className="rating">
          <div className="stars">★★★★☆</div>
          <span>
            <strong>4.6/5</strong> (25K+ reviews)
          </span>
        </div>
      </div>
      {/* Trust Badges */}
      <div className="trust-badges">
        <div className="trust-item">
          <div className="trust-icon">✦</div>
          <div>
            <div className="trust-title">Exclusive Deals</div>
            <div className="trust-desc">
              Save more with handpicked offers &amp; discounts
            </div>
          </div>
        </div>
        <div className="trust-item">
          <div className="trust-icon">✅</div>
          <div>
            <div className="trust-title">Flexible Booking</div>
            <div className="trust-desc">
              Change or cancel your booking with ease
            </div>
          </div>
        </div>
        <div className="trust-item">
          <div className="trust-icon">🔒</div>
          <div>
            <div className="trust-title">Secure Payments</div>
            <div className="trust-desc">
              Your payments are safe and 100% secure
            </div>
          </div>
        </div>
        <div className="trust-item">
          <div className="trust-icon">🎧</div>
          <div>
            <div className="trust-title">24/7 Support</div>
            <div className="trust-desc">
              We&apos;re here whenever you need us
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TopDestinations;
