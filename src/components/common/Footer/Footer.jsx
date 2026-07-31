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
  FaCcVisa,
  FaCcMastercard,
  FaCcPaypal,
  FaGooglePlay,
  FaApple,
} from "react-icons/fa";

import logo from "../../../assets/images/logo/logo-white.png";
import { productLinks, aboutLinks, supportLinks, hotelCities } from "../../../data/internalLinks";
import FooterLinks from "../FooterLinks/FooterLinks";
import PopularLinks from "../PopularLinks/PopularLinks";
import "./Footer.css";

const footerNavGroups = [
  { title: "Products", links: productLinks },
  { title: "Company", links: aboutLinks },
  { title: "Support", links: supportLinks },
];

const popularDestinationLinks = hotelCities;

const socialLinks = [
  { icon: FaFacebookF, url: "#", label: "Facebook" },
  { icon: FaInstagram, url: "#", label: "Instagram" },
  { icon: FaLinkedinIn, url: "#", label: "LinkedIn" },
  { icon: FaTwitter, url: "#", label: "Twitter" },
  { icon: FaYoutube, url: "#", label: "YouTube" },
];

const paymentMethods = [
  { icon: FaCcVisa, label: "Visa", className: "payment-icon--visa" },
  { icon: FaCcMastercard, label: "Mastercard", className: "payment-icon--mastercard" },
  { icon: FaCcPaypal, label: "PayPal", className: "payment-icon--paypal" },
];

const storeButtons = [
  {
    icon: FaGooglePlay,
    subtitle: "Get it on",
    title: "Google Play",
    url: "#",
    label: "Download on Google Play",
  },
  {
    icon: FaApple,
    subtitle: "Download on the",
    title: "App Store",
    url: "#",
    label: "Download on the App Store",
  },
];

export default function Footer() {
  return (
    <footer className="premium-footer">
      <div className="footer-container main-grid">
        {/* Brand */}
        <div className="brand-column">
          <div className="logo-wrapper">
            <img src={logo} alt="YatraB2B Logo" className="footer-logo" />
          </div>
          <p className="brand-desc">
            Discover the world with confidence. Book flights, hotels, holiday
            packages, cruises and much more with transparent pricing, secure
            payments and world-class customer support.
          </p>

          <div className="contact-details">
            <div className="contact-meta">
              <FaMapMarkerAlt className="meta-icon" aria-hidden="true" />
              <span>Gurugram, Haryana, India</span>
            </div>
            <div className="contact-meta">
              <FaPhoneAlt className="meta-icon" aria-hidden="true" />
              <a href="tel:+9118001234567" className="interactive-link">
                +91 1800 123 4567
              </a>
            </div>
            <div className="contact-meta">
              <FaEnvelope className="meta-icon" aria-hidden="true" />
              <a href="mailto:support@yatrab2b.com" className="interactive-link">
                support@yatrab2b.com
              </a>
            </div>
          </div>

          <div className="social-button-row">
            {socialLinks.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.label}
                  href={social.url}
                  className="social-circular-btn"
                  aria-label={social.label}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>

        {/* Nav columns */}
        <div className="navigation-links-wrapper">
          {footerNavGroups.map((group) => (
            <FooterLinks
              key={group.title}
              title={group.title}
              links={group.links}
            />
          ))}
        </div>

        {/* Payments + App */}
        <div className="payment-app-column">
          <h3 className="section-heading">Secure Payments</h3>
          <p className="payment-info-text">
            We support all major secure payment gateways for 100% safe business
            transactions.
          </p>
          <div className="payment-badges" role="list" aria-label="Accepted payment methods">
            {paymentMethods.map(({ icon: Icon, label, className }) => (
              <div
                key={label}
                className={`payment-badge ${className}`}
                role="listitem"
                title={label}
                aria-label={label}
              >
                <Icon className="payment-badge__icon" aria-hidden="true" />
              </div>
            ))}
          </div>

          <div className="app-download-card">
            <h4>Download Our App</h4>
            <p>Book faster and manage your trips and client accounts on the go.</p>
            <div className="store-buttons-container">
              {storeButtons.map((store) => {
                const Icon = store.icon;
                return (
                  <a
                    key={store.title}
                    href={store.url}
                    className="market-btn"
                    aria-label={store.label}
                  >
                    <Icon className="market-btn__icon" aria-hidden="true" />
                    <span className="market-btn__text">
                      <span className="btn-subtitle">{store.subtitle}</span>
                      <span className="btn-title">{store.title}</span>
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Popular Destinations */}
      <div className="footer-container popular-destinations-section">
        <h3 className="section-heading">Popular Destinations</h3>
        <PopularLinks
          links={popularDestinationLinks}
          ariaLabel="Popular hotel destinations"
          className="footer-popular-links"
        />
      </div>

      {/* Legal bar */}
      <div className="legal-footnote-bar">
        <div className="footer-container footnote-flex-container">
          <p className="copyright-text">
            © {new Date().getFullYear()} YatraB2B Travel Technologies. All
            Rights Reserved.
          </p>
          <nav className="legal-nav-links" aria-label="Legal Directory">
            <a href="#">Privacy Policy</a>
            <span className="divider-dot" aria-hidden="true">
              •
            </span>
            <a href="#">Terms &amp; Conditions</a>
            <span className="divider-dot" aria-hidden="true">
              •
            </span>
            <a href="#">Cookie Policy</a>
            <span className="divider-dot" aria-hidden="true">
              •
            </span>
            <a href="#">Sitemap</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
