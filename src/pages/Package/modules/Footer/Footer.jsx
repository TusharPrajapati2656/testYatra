import React from 'react';
import logo from '../../../../assets/images/logo/logo-white.png'; // Update path to your logo
import './Footer.css';

const Footer = () => {
  const footerColumns = [
    {
      title: "Play with Us",
      links: [
        "Destinations",
        "Weekend Getaways",
        "Early Bird Offers",
        "Member Deals",
        "Blog & Stories"
      ]
    },
    {
      title: "Support",
      links: [
        "Help Center",
        "Contact Us",
        "24/7 Live Chat",
        "Cancellation Policy",
        "FAQs"
      ]
    },
    {
      title: "Company",
      links: [
        "About Us",
        "Careers",
        "Press",
        "Partner with Us",
        "Terms & Conditions",
        "Privacy Policy"
      ]
    }
  ];

  return (
    <footer className="sb-footer">
      <div className="sb-footer-top">
        {/* Column 1 - Logo */}
        <div className="sb-footer-brand">
          <img src={logo} alt="YatraB2B Travel Logo" className="footer-logo" />
          <p className="footer-tagline">Made for travellers, by travellers</p>
        </div>

        {/* Column 2 - Play with Us */}
        <div className="sb-footer-col">
          <h5>Play with Us</h5>
          <ul>
            {footerColumns[0].links.map((link, index) => (
              <li key={index}>
                <a href="#" className="footer-link">{link}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3 - Support */}
        <div className="sb-footer-col">
          <h5>Support</h5>
          <ul>
            {footerColumns[1].links.map((link, index) => (
              <li key={index}>
                <a href="#" className="footer-link">{link}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4 - Company */}
        <div className="sb-footer-col">
          <h5>Company</h5>
          <ul>
            {footerColumns[2].links.map((link, index) => (
              <li key={index}>
                <a href="#" className="footer-link">{link}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="sb-footer-bottom">
        <div>© 2026 YatraB2B Travel Technologies</div>
        <div>Made for travellers, by travellers</div>
      </div>
    </footer>
  );
};

export default Footer;