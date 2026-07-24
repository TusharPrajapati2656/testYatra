import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../services/api";
import Auth from "../../../pages/Auth";
import Brand from "../../../booking/modules/Brand/Brand";
import "./Header.css";

export default function Header({ transparent = false }) {
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [profile, setProfile] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setProfile(null);
      return;
    }
    api.get("/api/auth/me")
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
  return (
    <>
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
          {profile ? (
            <div className="sb-profile-menu">
              <button className="sb-profile-trigger" onClick={() => setProfileOpen((open) => !open)}>
                {(profile.full_name || "User").trim().charAt(0).toUpperCase()}
              </button>
              {profileOpen && (
                <div className="sb-profile-dropdown">
                  <strong>{profile.full_name || "User"}</strong>
                  <small>{profile.phone || "Account"}</small>
                  <button onClick={() => alert(`${profile.full_name || "User"}\n${profile.phone || "Profile connected"}`)}>
                    <i className="bi bi-person" /> Profile
                  </button>
                  <button onClick={() => { localStorage.removeItem("token"); setProfile(null); setProfileOpen(false); }}>
                    <i className="bi bi-box-arrow-right" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button className="sb-signup" onClick={() => openAuth("signup")}>Sign up</button>
              <button className="sb-login" onClick={() => openAuth("login")}><i className="bi bi-person-circle" /> Login</button>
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
