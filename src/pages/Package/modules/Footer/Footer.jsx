import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTwitter,
  FaYoutube,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaCcVisa,
  FaCcMastercard,
  FaCcPaypal,
  FaShieldAlt,
  FaHeadset,
  FaUndoAlt,
  FaAward,
} from "react-icons/fa";

import logo from "../../../../assets/images/logo/logo-white.png";

import "./Footer.css";

const footerSections = [
  {
    title: "Products",
    links: [
      "Flights",
      "Hotels",
      "Holiday Packages",
      "Cruises",
      "Bus",
      "Visa Services",
    ],
  },
  {
    title: "Company",
    links: [
      "About Us",
      "Careers",
      "Our Partners",
      "Travel Blog",
      "Press",
      "Investor Relations",
    ],
  },
  {
    title: "Support",
    links: [
      "Help Centre",
      "Contact Us",
      "Cancellation",
      "Refund Status",
      "FAQs",
      "Travel Guidelines",
    ],
  },
];

const socialLinks = [
  {
    icon: FaFacebookF,
    url: "#",
  },
  {
    icon: FaInstagram,
    url: "#",
  },
  {
    icon: FaLinkedinIn,
    url: "#",
  },
  {
    icon: FaTwitter,
    url: "#",
  },
  {
    icon: FaYoutube,
    url: "#",
  },
];

const trustItems = [
  {
    icon: FaShieldAlt,
    title: "100% Secure Payments",
    subtitle: "PCI DSS Protected",
  },
  {
    icon: FaHeadset,
    title: "24×7 Customer Support",
    subtitle: "Always Available",
  },
  {
    icon: FaUndoAlt,
    title: "Easy Cancellation",
    subtitle: "Quick Refund Process",
  },
  {
    icon: FaAward,
    title: "Trusted Travel Partner",
    subtitle: "Thousands of Happy Travellers",
  },
];

export default function Footer() {
  return (
    <footer className="footer">
      {/* ===========================================================
    FOOTER TOP
=========================================================== */}

      <section className="footer-top">
        {/* ===========================
      BRAND
  ============================ */}

        <div className="footer-brand">
          <img src={logo} alt="YatraB2B" className="footer-logo" />

          <p className="footer-description">
            Discover the world with confidence. Book flights, hotels, holiday
            packages, cruises and much more with transparent pricing, secure
            payments and world-class customer support.
          </p>

          {/* CONTACT */}

          <div className="footer-contact">
            <div className="footer-contact-item">
              <FaMapMarkerAlt />

              <span>Gurugram, Haryana, India</span>
            </div>

            <div className="footer-contact-item">
              <FaPhoneAlt />

              <a href="tel:+9118001234567">+91 1800 123 4567</a>
            </div>

            <div className="footer-contact-item">
              <FaEnvelope />

              <a href="mailto:support@yatrab2b.com">support@yatrab2b.com</a>
            </div>
          </div>

          {/* SOCIAL */}

          <div className="footer-social">
            {socialLinks.map((item, index) => {
              const Icon = item.icon;

              return (
                <a key={index} href={item.url} className="footer-social-link">
                  <Icon />
                </a>
              );
            })}
          </div>
        </div>

        {/* ===========================
      LINKS
  ============================ */}

        <div className="footer-info">
          {footerSections.map((section) => (
            <div className="footer-column" key={section.title}>
              <h3>{section.title}</h3>

              <ul>
                {section.links.map((link) => (
                  <li key={link}>
                    <a href="#">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ===========================
      PAYMENT
  ============================ */}

        <div className="footer-column">
          <h3>Secure Payments</h3>

          <p className="footer-payment-text">
            We support all major payment methods for safe and secure
            transactions.
          </p>

          <div className="footer-payment-icons">
            <FaCcVisa />

            <FaCcMastercard />

            <FaCcPaypal />
          </div>

          <div className="footer-app-box">
            <h4>Download Our App</h4>

            <p>Book faster and manage your trips on the go.</p>

            <div className="footer-store-buttons">
              <button>Google Play</button>

              <button>App Store</button>
            </div>
          </div>
        </div>
      </section>

      <section className="footer-why-us">
        <div className="footer-why-card">
          <h4>2 Million+</h4>

          <p>Happy Travellers</p>
        </div>

        <div className="footer-why-card">
          <h4>150+</h4>

          <p>Countries Covered</p>
        </div>

        <div className="footer-why-card">
          <h4>25,000+</h4>

          <p>Hotels</p>
        </div>

        <div className="footer-why-card">
          <h4>24×7</h4>

          <p>Customer Support</p>
        </div>
      </section>
      {/* ===========================================================
    TRUST SECTION
=========================================================== */}

      <section className="footer-trust">
        {trustItems.map((item) => {
          const Icon = item.icon;

          return (
            <article key={item.title} className="footer-trust-card">
              <div className="footer-trust-icon">
                <Icon />
              </div>

              <div>
                <h4>{item.title}</h4>

                <p>{item.subtitle}</p>
              </div>
            </article>
          );
        })}
      </section>

      {/* ===========================================================
    DESTINATION EXPLORER
=========================================================== */}

      <section className="footer-destinations">
        <div className="footer-destination-column">
          <h3>Popular Domestic Destinations</h3>

          <div className="footer-tag-list">
            {[
              "Goa",
              "Manali",
              "Shimla",
              "Kashmir",
              "Kerala",
              "Leh",
              "Andaman",
              "Jaipur",
              "Rishikesh",
              "Darjeeling",
              "Udaipur",
              "Ooty",
            ].map((item) => (
              <a href="#" key={item} className="footer-tag">
                {item}
              </a>
            ))}
          </div>
        </div>

        <div className="footer-destination-column">
          <h3>Popular International Destinations</h3>

          <div className="footer-tag-list">
            {[
              "Dubai",
              "Bali",
              "Thailand",
              "Singapore",
              "Maldives",
              "Vietnam",
              "Japan",
              "Europe",
              "Turkey",
              "Malaysia",
              "Mauritius",
              "Sri Lanka",
            ].map((item) => (
              <a href="#" key={item} className="footer-tag">
                {item}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ===========================================================
    BOTTOM
=========================================================== */}

      <section className="footer-bottom">
        <div className="footer-bottom-left">
          <p>
            © {new Date().getFullYear()} YatraB2B Travel Technologies. All
            Rights Reserved.
          </p>
        </div>

        <nav className="footer-bottom-links" aria-label="Footer Navigation">
          <a href="#">Privacy Policy</a>

          <span>|</span>

          <a href="#">Terms & Conditions</a>

          <span>|</span>

          <a href="#">Cookie Policy</a>

          <span>|</span>

          <a href="#">Sitemap</a>
        </nav>
      </section>
    </footer>
  );
}
