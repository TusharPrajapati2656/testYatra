import './ServiceNavbar.css';
import { NAV_TABS, TAB_ICONS } from './serviceNavbarData';
import useServiceNavbar from './useServiceNavbar';

const ServiceNavbar = ({ activeTab }) => {
  const { handleNavigation } = useServiceNavbar();

  return (
    <nav className="service-nav" aria-label="Service navigation">
      <div className="service-nav-row" role="tablist">
        {NAV_TABS.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`service-nav-tab${isActive ? ' service-nav-active' : ''}`}
              onClick={() => handleNavigation(tab.id)}
            >
              <span className="service-nav-icon-box" aria-hidden="true">
                <i className={`bi ${TAB_ICONS[tab.id]} service-nav-icon`} />
              </span>
              <span className="service-nav-label">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default ServiceNavbar;