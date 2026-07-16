import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import "./PopularLinks.css";

/**
 * PopularLinks.jsx
 * -----------------------------------------------------------------------
 * Compact, horizontally-wrapping pill cluster for a set of internal links
 * (e.g. Popular Hotel Cities, Popular Airports, Support links). Renders
 * without its own heading — designed to sit inline within a page, or as
 * `children` of <InternalLinkSection /> when a heading/description/CTA
 * block is needed around it.
 */
function PopularLinks({ links, ariaLabel = "Popular links", className = "" }) {
  if (!links || links.length === 0) return null;

  return (
    <nav className={`popular-links${className ? ` ${className}` : ""}`} aria-label={ariaLabel}>
      <ul className="popular-links__list">
        {links.map((link) => (
          <li key={link.id ?? link.to} className="popular-links__item">
            <Link to={link.to} className="popular-links__pill">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

PopularLinks.propTypes = {
  links: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      label: PropTypes.string.isRequired,
      to: PropTypes.string.isRequired,
    }),
  ).isRequired,
  ariaLabel: PropTypes.string,
  className: PropTypes.string,
};

export default PopularLinks;
