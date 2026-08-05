import "./ServiceNavbar.css";
import { NAV_TABS, TAB_ICONS } from "./serviceNavbarData";
import useServiceNavbar from "./useServiceNavbar";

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
            <i className={`bi ${TAB_ICONS[tab.id]} service-nav-icon`} />
          </span>

          <span className="service-nav-label ">{tab.label}</span>

          <span className="service-nav-bottom-line"></span>
        </button>
      ))}
    </nav>
  );
};

export default ServiceNavbar;
