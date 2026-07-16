import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import "./FooterLinks.css";

/**
 * FooterLinks.jsx
 * -----------------------------------------------------------------------
 * Single footer navigation column: a heading + list of links. Reusable
 * building block for every column in <Footer />, driven entirely by data
 * (see data/internalLinks/*.js) instead of hardcoded label arrays.
 */
function FooterLinks({ title, links, headingLevel: HeadingTag = "h3", className = "" }) {
  if (!links || links.length === 0) return null;

  return (
    <div className={`footer-links${className ? ` ${className}` : ""}`}>
      <HeadingTag className="footer-links__title">{title}</HeadingTag>
      <ul className="footer-links__list">
        {links.map((link) => (
          <li key={link.id ?? link.to} className="footer-links__item">
            <Link to={link.to} className="footer-links__link">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

FooterLinks.propTypes = {
  title: PropTypes.string.isRequired,
  links: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      label: PropTypes.string.isRequired,
      to: PropTypes.string.isRequired,
    }),
  ).isRequired,
  headingLevel: PropTypes.oneOf(["h3", "h4"]),
  className: PropTypes.string,
};

export default FooterLinks;
