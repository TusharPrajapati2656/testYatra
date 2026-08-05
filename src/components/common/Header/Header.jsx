import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Brand from "../../../booking/modules/Brand/Brand";
import { useAuth } from "../../../context/AuthContext";
import "./Header.css";

export default function Header({ transparent = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, openAuth, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(() => window.scrollY > 24);
  const menuRef = useRef(null);

  const homePaths = ["/", "/hotels", "/package", "/packages", "/visa", "/cabs"];
  const isHomePage = homePaths.includes(location.pathname);
  const useLightTheme = (transparent || isHomePage) && !hasScrolled;
  const showServiceLinks = !isHomePage || hasScrolled;

  const serviceLinks = [
    { label: "Flights", to: "/", active: location.pathname === "/" || location.pathname === "/flights" },
    { label: "Hotels", to: "/hotels", active: location.pathname.startsWith("/hotel") },
    { label: "Packages", to: "/package", active: location.pathname.startsWith("/package") || location.pathname === "/packages" },
    { label: "Visa", to: "/visa", active: location.pathname.startsWith("/visa") },
    { label: "Cabs", to: "/cabs", active: location.pathname.startsWith("/cab") },
  ];

  useEffect(() => {
    const updateScrolledState = () => setHasScrolled(window.scrollY > 24);

    updateScrolledState();
    window.addEventListener("scroll", updateScrolledState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrolledState);
  }, [location.pathname]);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.first_name ||
    user?.email ||
    user?.phone ||
    "";
  const initial = displayName ? displayName.trim().charAt(0).toUpperCase() : "?";

  const handleLogout = async () => {
    setMenuOpen(false);
    await signOut();
    navigate("/");
  };

  return (
    <header
      className={`sb-header ${useLightTheme ? "sb-header-hero" : ""} ${hasScrolled ? "is-sticky" : ""}`}
    >
      <button className="sb-logo-button" onClick={() => navigate("/")}>
        <Brand light={useLightTheme} />
      </button>
      <nav>
        {showServiceLinks && (
          <div className="sb-service-links" aria-label="Travel services">
            {serviceLinks.map(({ label, to, active }) => (
              <button
                key={to}
                type="button"
                className={`sb-service-link ${active ? "is-active" : ""}`}
                onClick={() => navigate(to)}
                aria-current={active ? "page" : undefined}
              >
                {label}
              </button>
            ))}
          </div>
        )}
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
                    navigate("/profile");
                  }}
                >
                  <i className="bi bi-person" /> Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/wishlist");
                  }}
                >
                  <i className="bi bi-heart" /> My Wishlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/wallet");
                  }}
                >
                  <i className="bi bi-wallet2" /> My Wallet
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/bookings");
                  }}
                >
                  <i className="bi bi-suitcase2" /> My Bookings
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