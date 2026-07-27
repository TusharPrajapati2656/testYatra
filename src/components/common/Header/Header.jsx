import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../../../services/api";
import Auth from "../../../pages/Auth";
import Brand from "../../../booking/modules/Brand/Brand";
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

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [profile, setProfile] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

  // Active Tab & Indicator Effect Logic
  const [activeTab, setActiveTab] = useState("/flights");
  const [indicatorStyle, setIndicatorStyle] = useState({});
  const tabsRef = useRef([]);

  // Active path identify karna URL location change hone par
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

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setProfile(null);
      return;
    }
    api
      .get("/api/auth/me")
      .then(({ data }) => setProfile(data.profile || null))
      .catch(() => {
        localStorage.removeItem("token");
        setProfile(null);
      });
  }, [authOpen]);

  const openAuth = (mode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const handleServiceClick = (path) => {
    setActiveTab(path);
    navigate(path);
  };

  return (
    <>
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
          {profile ? (
            <div className="sb-profile-menu">
              <button
                className="sb-profile-trigger"
                onClick={() => setProfileOpen((open) => !open)}
              >
                {(profile.full_name || "User").trim().charAt(0).toUpperCase()}
              </button>
              {profileOpen && (
                <div className="sb-profile-dropdown">
                  <strong>{profile.full_name || "User"}</strong>
                  <small>{profile.phone || "Account"}</small>
                  <button
                    onClick={() =>
                      alert(
                        `${profile.full_name || "User"}\n${profile.phone || "Profile connected"}`
                      )
                    }
                  >
                    <i className="bi bi-person" /> Profile
                  </button>
                  <button
                    onClick={() => {
                      localStorage.removeItem("token");
                      setProfile(null);
                      setProfileOpen(false);
                    }}
                  >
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

      <Auth
        key={authMode}
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        showHero={false}
        initialMode={authMode}
      />
    </>
  );
}