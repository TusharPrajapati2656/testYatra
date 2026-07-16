import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import "./PopularRoutes.css";

/**
 * PopularRoutes.jsx
 * -----------------------------------------------------------------------
 * Renders a grid of origin -> destination route cards. Flight routes and
 * cab routes share the same { fromCity, toCity, label, to } shape (see
 * data/internalLinks/flightRoutes.js and data/internalLinks/cabRoutes.js),
 * so this single component serves both.
 */
function PopularRoutes({ routes, ariaLabel = "Popular routes", className = "" }) {
  if (!routes || routes.length === 0) return null;

  return (
    <nav className={`popular-routes${className ? ` ${className}` : ""}`} aria-label={ariaLabel}>
      <ul className="popular-routes__grid">
        {routes.map((route) => (
          <li key={route.id ?? route.to} className="popular-routes__item">
            <Link to={route.to} className="popular-routes__card" aria-label={route.label}>
              <span className="popular-routes__city">{route.fromCity}</span>
              <span className="popular-routes__arrow" aria-hidden="true">→</span>
              <span className="popular-routes__city">{route.toCity}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

PopularRoutes.propTypes = {
  routes: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      fromCity: PropTypes.string.isRequired,
      toCity: PropTypes.string.isRequired,
      to: PropTypes.string.isRequired,
      label: PropTypes.string,
    }),
  ).isRequired,
  ariaLabel: PropTypes.string,
  className: PropTypes.string,
};

export default PopularRoutes;
