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
  FaGooglePlay,
  FaApple,
} from "react-icons/fa";

// Logo placeholder - replace with your actual asset path
import logo from "../../../assets/images/logo/logo-white.png";
import { productLinks, aboutLinks, supportLinks, hotelCities } from "../../../data/internalLinks";
import FooterLinks from "../FooterLinks/FooterLinks";
import PopularLinks from "../PopularLinks/PopularLinks";
import "./Footer.css";

// Footer nav columns are now data-driven — each links straight into a
// real route (existing routes for Products, new InfoPage routes for
// Company) instead of the previous non-functional "#" anchors.
const footerNavGroups = [
  { title: "Products", links: productLinks },
  { title: "Company", links: aboutLinks },
  { title: "Support", links: supportLinks },
];

// Replaces the previously-unused domesticDestinations/internationalDestinations
// string arrays with real, routable hotel-city links.
const popularDestinationLinks = hotelCities;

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

export default function Footer() {
  return (
    <footer className="premium-footer">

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
          {footerNavGroups.map((group) => (
            <FooterLinks key={group.title} title={group.title} links={group.links} />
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
                <FaGooglePlay className="market-btn-icon" />
                <span className="market-btn-text">
                  <span className="btn-subtitle">Get it on</span>
                  <span className="btn-title">Google Play</span>
                </span>
              </a>
              <a href="#" className="market-btn app-store">
                <FaApple className="market-btn-icon" />
                <span className="market-btn-text">
                  <span className="btn-subtitle">Download on the</span>
                  <span className="btn-title">App Store</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>


      {/* Popular Destinations — internal-linking strip for SEO/crawlability */}
      <div className="footer-container popular-destinations-section">
        <h3 className="section-heading">Popular Destinations</h3>
        <PopularLinks
          links={popularDestinationLinks}
          ariaLabel="Popular hotel destinations"
          className="footer-popular-links"
        />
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