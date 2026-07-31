import "./ServiceNavbar.css";
import { NAV_TABS, TAB_ICONS } from "./serviceNavbarData";
import useServiceNavbar from "./useServiceNavbar";
import flightIcon from "../../../../assets/images/svg/flight.svg";
import hotelIcon from "../../../../assets/images/svg/hotel.svg";
import cabIcon from "../../../../assets/images/svg/cab.svg";
import holidayIcon from "../../../../assets/images/svg/holiday.svg";

// No SVG for Visa yet — it keeps falling back to its bootstrap-icon glyph
// (TAB_ICONS below) instead of going without an icon.
const TAB_SVG_ICONS = {
  flights: flightIcon,
  hotels: hotelIcon,
  cabs: cabIcon,
  packages: holidayIcon,
};

const ServiceNavbar = ({ activeTab }) => {
  const { handleNavigation } = useServiceNavbar();

  return (
    <nav className="service-nav-row">
      {NAV_TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`service-nav-tab ${
            activeTab === tab.id ? "service-nav-active" : ""
          }`}
          onClick={() => handleNavigation(tab.id)}
        >
          <span className="service-nav-top-line"></span>

          <span className="service-nav-icon-box">
            {TAB_SVG_ICONS[tab.id] ? (
              <img
                src={TAB_SVG_ICONS[tab.id]}
                alt=""
                className="service-nav-icon service-nav-svg-icon"
              />
            ) : (
              <i className={`bi ${TAB_ICONS[tab.id]} service-nav-icon`} />
            )}
          </span>

          <span className="service-nav-label">{tab.label}</span>

          <span className="service-nav-bottom-line"></span>
        </button>
      ))}
    </nav>
  );
};

export default ServiceNavbar;
