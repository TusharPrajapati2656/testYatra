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
const CITY_IMAGES = {
  agra: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=120&q=80",
  jaipur: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=120&q=80",
  pune: "https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&w=120&q=80",
  lonavala: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=120&q=80",
  mysuru: "https://images.unsplash.com/photo-1600100397608-f010e42ec9fb?auto=format&fit=crop&w=120&q=80",
  mysore: "https://images.unsplash.com/photo-1600100397608-f010e42ec9fb?auto=format&fit=crop&w=120&q=80",
  pondicherry: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=120&q=80",
  chandigarh: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=120&q=80",
  munnar: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=120&q=80",
  delhi: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=120&q=80",
  newdelhi: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=120&q=80",
  mumbai: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=120&q=80",
  bengaluru: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=120&q=80",
  bangalore: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=120&q=80",
  goa: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=120&q=80",
  shimla: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=120&q=80",
  manali: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=120&q=80",
  haridwar: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=120&q=80",
  dehradun: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=120&q=80",
};

const getCityImage = (city) => {
  if (!city) return null;
  const key = city.toLowerCase().replace(/[^a-z]/g, "").trim();
  return CITY_IMAGES[key] || null;
};

function PopularRoutes({ routes, ariaLabel = "Popular routes", className = "" }) {
  if (!routes || routes.length === 0) return null;

  return (
    <nav className={`popular-routes popular-routes--horizontal${className ? ` ${className}` : ""}`} aria-label={ariaLabel}>
      <ul className="popular-routes__grid">
        {routes.map((route) => {
          const imgUrl = getCityImage(route.toCity) || getCityImage(route.fromCity) || "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=120&q=80";
          return (
            <li key={route.id ?? route.to} className="popular-routes__item">
              <Link to={route.to} className="popular-routes__card" aria-label={route.label}>
                <div className="popular-routes__media-badge">
                  <img
                    src={imgUrl}
                    alt={route.toCity}
                    className="popular-routes__thumb-img"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=120&q=80";
                    }}
                  />
                </div>
                <div className="popular-routes__card-info">
                  <div className="popular-routes__city-pair">
                    <span className="popular-routes__city-from">{route.fromCity}</span>
                    <span className="popular-routes__trip-icon">
                      <i className="bi bi-arrow-right-short" />
                    </span>
                    <span className="popular-routes__city-to">{route.toCity}</span>
                  </div>
                  {route.distanceKm ? (
                    <span className="popular-routes__distance-tag">
                      ⚡ {route.distanceKm} Kms • Direct Route
                    </span>
                  ) : (
                    <span className="popular-routes__distance-tag">
                      🚕 Daily Express Cab
                    </span>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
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
