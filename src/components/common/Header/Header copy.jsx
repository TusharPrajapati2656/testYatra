import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Brand from "../../../booking/modules/Brand/Brand";
import { useAuth } from "../../../context/AuthContext";
import "./Header.css";

export default function Header({ transparent = false }) {
  const navigate = useNavigate();
  const { user, openAuth, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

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
    <header className={`sb-header ${transparent ? "sb-header-hero" : ""}`}>
      <button className="sb-logo-button" onClick={() => navigate("/")}>
        <Brand light={transparent} />
      </button>
      <nav>
        <a href="#offers">Offers</a>
        <a href="#support">Support</a>
        <button className="sb-mytrips">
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
                    alert("Profile page is not implemented yet.");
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
