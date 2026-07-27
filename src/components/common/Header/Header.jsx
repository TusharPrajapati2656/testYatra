import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Brand from "../../../booking/modules/Brand/Brand";
import { useAuth } from "../../../context/AuthContext";
import "./Header.css";

// Navigation tabs list
const NAV_SERVICES = [
  { label: "Flights", icon: "bi-airplane", path: "/flights" },
  { label: "Hotels", icon: "bi-buildings", path: "/hotels" },
  { label: "Packages", icon: "bi-backpack", path: "/packages" },
  { label: "Visa", icon: "bi-passport", path: "/visa" },
  { label: "Cabs", icon: "bi-car-front", path: "/cabs" },
];

export default function Header({ transparent = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, openAuth, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Active Tab & Indicator Effect Logic
  const [activeTab, setActiveTab] = useState("/flights");
  const [indicatorStyle, setIndicatorStyle] = useState({});
  const tabsRef = useRef([]);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Active path identify handle
  useEffect(() => {
    const currentPath = location.pathname;
    const matchedTab = NAV_SERVICES.find((item) => item.path === currentPath);
    if (matchedTab) {
      setActiveTab(matchedTab.path);
    }
  }, [location.pathname]);

  // Indicator positions calculation effect
  useEffect(() => {
    const activeIndex = NAV_SERVICES.findIndex((item) => item.path === activeTab);
    const activeNode = tabsRef.current[activeIndex];

    if (activeNode) {
      setIndicatorStyle({
        left: `${activeNode.offsetLeft}px`,
        width: `${activeNode.offsetWidth}px`,
      });
    }
  }, [activeTab]);

  const handleServiceClick = (path) => {
    setActiveTab(path);
    navigate(path);
  };

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.first_name ||
    user?.email ||
    user?.phone ||
    "";
  const initial = displayName ? displayName.trim().charAt(0).toUpperCase() : "U";

  const handleLogout = async () => {
    setMenuOpen(false);
    await signOut();
    navigate("/");
  };

  return (
    <header className={`sb-header ${transparent ? "sb-header-hero" : ""}`}>
      <div className="sb-header-left">
        <button className="sb-logo-button" onClick={() => navigate("/")}>
          <Brand light={transparent} />
        </button>

        {/* Dynamic Category Navigation with Active Indicator */}
        <div className="sb-category-nav">
          {NAV_SERVICES.map((service, index) => (
            <button
              key={service.label}
              ref={(el) => (tabsRef.current[index] = el)}
              className={`sb-nav-tab ${activeTab === service.path ? "active" : ""}`}
              onClick={() => handleServiceClick(service.path)}
            >
              <i className={`bi ${service.icon}`} />
              <span>{service.label}</span>
            </button>
          ))}
          {/* Sliding Indicator */}
          <span className="sb-nav-indicator" style={indicatorStyle} />
        </div>
      </div>

      <nav className="sb-header-right">
        <a href="#offers">Offers</a>
        <a href="#support">Support</a>
        <button className="sb-mytrips" onClick={() => navigate("/bookings")}>
          <i className="bi bi-suitcase2" /> My Trips
        </button>
        {user ? (
          <div className="sb-account" ref={menuRef}>
            <button
              type="button"
              className="sb-account-avatar"
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="true"
              aria-expanded={menuOpen}
              aria-label="Account menu"
            >
              {initial}
            </button>
            {menuOpen && (
              <div className="sb-account-menu">
                <div className="sb-account-menu__identity">{displayName}</div>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    alert(`Profile details:\n${displayName}`);
                  }}
                >
                  <i className="bi bi-person" /> Profile
                </button>
                <button type="button" onClick={handleLogout}>
                  <i className="bi bi-box-arrow-right" /> Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <button className="sb-signup" onClick={() => openAuth("signup")}>
              Sign up
            </button>
            <button className="sb-login" onClick={() => openAuth("login")}>
              <i className="bi bi-person-circle" /> Login
            </button>
          </>
        )}
      </nav>
    </header>
  );
}