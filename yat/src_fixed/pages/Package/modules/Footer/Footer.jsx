import React from "react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTwitter,
  FaYoutube,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaShieldAlt,
  FaHeadset,
  FaUndoAlt,
  FaAward,
} from "react-icons/fa";

// Logo placeholder - replace with your actual asset path
import logo from "../../../../assets/images/logo/logo-white.png";
import "./Footer.css";

const footerSections = [
  {
    title: "Products",
    links: ["Flights", "Hotels", "Holiday Packages", "Cruises", "Bus", "Visa Services"],
  },
  {
    title: "Company",
    links: ["About Us", "Careers", "Our Partners", "Travel Blog", "Press", "Investor Relations"],
  },
  {
    title: "Support",
    links: ["Help Centre", "Contact Us", "Cancellation", "Refund Status", "FAQs", "Travel Guidelines"],
  },
];

const socialLinks = [
  { icon: FaFacebookF, url: "#", label: "Facebook" },
  { icon: FaInstagram, url: "#", label: "Instagram" },
  { icon: FaLinkedinIn, url: "#", label: "LinkedIn" },
  { icon: FaTwitter, url: "#", label: "Twitter" },
  { icon: FaYoutube, url: "#", label: "YouTube" },
];

const statsItems = [
  { value: "2 Million+", label: "Happy Travellers" },
  { value: "150+", label: "Countries Covered" },
  { value: "25,000+", label: "Partner Hotels" },
  { value: "24×7", label: "Dedicated Support" },
];

const trustItems = [
  {
    icon: FaShieldAlt,
    title: "100% Secure Payments",
    subtitle: "PCI DSS Compliant Infrastructure",
    accent: "red"
  },
  {
    icon: FaHeadset,
    title: "24×7 B2B Support",
    subtitle: "Round-the-clock Agent Assistance",
    accent: "blue"
  },
  {
    icon: FaUndoAlt,
    title: "Instant Cancellations",
    subtitle: "Automated & Quick Refund Process",
    accent: "blue"
  },
  {
    icon: FaAward,
    title: "Trusted Travel Partner",
    subtitle: "Highly Rated National Network",
    accent: "blue"
  },
];

const domesticDestinations = [
  "Goa", "Manali", "Shimla", "Kashmir", "Kerala", "Leh", "Andaman", "Jaipur", "Rishikesh", "Darjeeling", "Udaipur", "Ooty"
];

const internationalDestinations = [
  "Dubai", "Bali", "Thailand", "Singapore", "Maldives", "Vietnam", "Japan", "Europe", "Turkey", "Malaysia", "Mauritius", "Sri Lanka"
];

export default function Footer() {
  return (
    <footer className="premium-footer">
      
      {/* 2. HIGH-IMPACT CORPORATE STATS */}
      <div className="footer-container">
        <div className="corporate-stats-row">
          {statsItems.map((stat, idx) => (
            <div key={idx} className="stat-node">
              <div className="stat-metric">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. TRUST & SECURITY CARDS */}
      <div className="footer-container">
        <div className="trust-cards-grid">
          {trustItems.map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div key={idx} className={`trust-card-item ${item.accent === 'red' ? 'accent-red' : ''}`}>
                <div className="trust-icon-box">
                  <IconComp />
                </div>
                <div className="trust-text-box">
                  <h4>{item.title}</h4>
                  <p>{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. BRAND & PRIMARY LINKS SECTION */}
      <div className="footer-container main-grid">
        {/* Brand Information Column */}
        <div className="brand-column">
          <div className="logo-wrapper">
            <img src={logo} alt="YatraB2B Logo" className="footer-logo" />
          </div>
          <p className="brand-desc">
            Discover the world with confidence. Book flights, hotels, holiday packages, cruises and much more with transparent pricing, secure payments and world-class customer support.
          </p>
          
          <div className="contact-details">
            <div className="contact-meta">
              <FaMapMarkerAlt className="meta-icon" />
              <span>Gurugram, Haryana, India</span>
            </div>
            <div className="contact-meta">
              <FaPhoneAlt className="meta-icon" />
              <a href="tel:+9118001234567" className="interactive-link">+91 1800 123 4567</a>
            </div>
            <div className="contact-meta">
              <FaEnvelope className="meta-icon" />
              <a href="mailto:support@yatrab2b.com" className="interactive-link">support@yatrab2b.com</a>
            </div>
          </div>

          <div className="social-button-row">
            {socialLinks.map((social, idx) => {
              const IconComponent = social.icon;
              return (
                <a key={idx} href={social.url} className="social-circular-btn" aria-label={social.label}>
                  <IconComponent />
                </a>
              );
            })}
          </div>
        </div>

        {/* Dynamic Navigation Columns */}
        <div className="navigation-links-wrapper">
          {footerSections.map((section) => (
            <div className="nav-column" key={section.title}>
              <h3 className="section-heading">{section.title}</h3>
              <ul className="link-list">
                {section.links.map((link) => (
                  <li key={link} className="link-item">
                    <a href="#" className="footer-nav-anchor">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Secure & App Download Column */}
        <div className="payment-app-column">
          <h3 className="section-heading">Secure Payments</h3>
          <p className="payment-info-text">
            We support all major secure payment gateways for 100% safe business transactions.
          </p>
          <div className="payment-badges">
            <div className="badge-placeholder">Visa</div>
            <div className="badge-placeholder">Mastercard</div>
            <div className="badge-placeholder">PayPal</div>
          </div>

          <div className="app-download-card">
            <h4>Download Our App</h4>
            <p>Book faster and manage your trips and client accounts on the go.</p>
            <div className="store-buttons-container">
              <a href="#" className="market-btn google-play">
                <span className="btn-subtitle">Get it on</span>
                <span className="btn-title">Google Play</span>
              </a>
              <a href="#" className="market-btn app-store">
                <span className="btn-subtitle">Download on the</span>
                <span className="btn-title">App Store</span>
              </a>
            </div>
          </div>
        </div>
      </div>


      {/* 5. LEGAL & COPYRIGHT FOOTNOTE */}
      <div className="legal-footnote-bar">
        <div className="footer-container footnote-flex-container">
          <p className="copyright-text">
            © {new Date().getFullYear()} YatraB2B Travel Technologies. All Rights Reserved.
          </p>
          <nav className="legal-nav-links" aria-label="Legal Directory">
            <a href="#">Privacy Policy</a>
            <span className="divider-dot">•</span>
            <a href="#">Terms & Conditions</a>
            <span className="divider-dot">•</span>
            <a href="#">Cookie Policy</a>
            <span className="divider-dot">•</span>
            <a href="#">Sitemap</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}