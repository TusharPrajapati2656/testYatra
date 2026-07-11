import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Auth from "../../../pages/Auth";
import Brand from "../../../booking/modules/Brand/Brand";
import "./Header.css";

export default function Header({ transparent = false }) {
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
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
          <button className="sb-signup" onClick={() => openAuth("signup")}>
            Sign up
          </button>
          <button className="sb-login" onClick={() => openAuth("login")}>
            <i className="bi bi-person-circle" /> Login
          </button>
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
