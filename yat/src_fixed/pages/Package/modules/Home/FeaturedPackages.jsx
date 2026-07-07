import { useNavigate } from "react-router-dom";
import "./FeaturedPackages.css";

const FEATURED_PACKAGES = [
  {
    id: "goa-beach",
    destination: "Goa",
    country: "India",
    tag: "Best Seller",
    nights: 4,
    days: 5,
    rating: 4.6,
    reviews: 1284,
    price: 18999,
    oldPrice: 24999,
    link : 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: "bali-honeymoon",
    destination: "Bali",
    country: "Indonesia",
    tag: "Trending",
    nights: 5,
    days: 6,
    rating: 4.8,
    reviews: 962,
    price: 42999,
    oldPrice: 52999,
    link : 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: "dubai-luxury",
    destination: "Dubai",
    country: "UAE",
    tag: "Luxury",
    nights: 4,
    days: 5,
    rating: 4.7,
    reviews: 1105,
    price: 39999,
    oldPrice: 47999,
    link : 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: "manali-adventure",
    destination: "Manali",
    country: "India",
    tag: "Adventure",
    nights: 3,
    days: 4,
    rating: 4.5,
    reviews: 731,
    price: 12999,
    oldPrice: 16999,
    link : 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: "singapore-family",
    destination: "Singapore",
    country: "Singapore",
    tag: "Family",
    nights: 5,
    days: 6,
    rating: 4.7,
    reviews: 854,
    price: 45999,
    oldPrice: 54999,
    link : 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: "kerala-backwaters",
    destination: "Kerala",
    country: "India",
    tag: "Popular",
    nights: 4,
    days: 5,
    rating: 4.6,
    reviews: 690,
    price: 21999,
    oldPrice: 27999,
    link : 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
  },
];

const formatPrice = (value) => `₹${value.toLocaleString("en-IN")}`;

export default function FeaturedPackages({ packages = FEATURED_PACKAGES }) {
  const navigate = useNavigate();
  return (
    <section className="fpk-section">
      <div className="fpk-header">
        <div>
          <h2>Featured Holiday Packages</h2>
          <p>Handpicked deals across India and abroad, bundled and ready to book</p>
        </div>
        <a href="/packages" className="fpk-viewall">
          View all packages
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </a>
      </div>

      <div className="fpk-grid">
        {packages.map((pkg) => (
          <div key={pkg.id} className="fpk-card">
            <div className="fpk-thumb">
                <img src={pkg.link} alt="" />
              <span className="fpk-tag">{pkg.tag}</span>
            </div>

            <div className="fpk-body">
              <div className="fpk-top">
                <h3>{pkg.destination}</h3>
                <span className="fpk-rating">
                  <i className="bi bi-star-fill" aria-hidden="true" />
                  {pkg.rating}
                </span>
              </div>
              <p className="fpk-country">{pkg.country}</p>

              <div className="fpk-meta">
                <span>
                  <i className="bi bi-calendar3" aria-hidden="true" />
                  {pkg.nights}N / {pkg.days}D
                </span>
                <span>
                  <i className="bi bi-people" aria-hidden="true" />
                  {pkg.reviews} reviews
                </span>
              </div>

              <div className="fpk-foot">
                <div className="fpk-price-block">
                  <small>Starting from</small>
                  <div className="fpk-price-row">
                    <b>{formatPrice(pkg.price)}</b>
                    <s>{formatPrice(pkg.oldPrice)}</s>
                  </div>
                </div>
                <button
                  type="button"
                  className="fpk-view-btn"
                  onClick={() =>
                    navigate(`/package/${pkg.id}`, {
                      state: {
                        title: `${pkg.destination} Package`,
                        destination: pkg.destination,
                        country: pkg.country,
                        nights: pkg.nights,
                        days: pkg.days,
                        price: pkg.price,
                      },
                    })
                  }
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
