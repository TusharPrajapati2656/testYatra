import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Header.css";

export default function Header() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sb-header">
      <div className="sb-wrap sb-header-inner">
        <button className="sb-logo-button" onClick={() => navigate("/")}>
          <span className="sb-logo-mark">W</span> Wanderlust
        </button>
        <nav className={menuOpen ? "sb-open" : ""}>
          <a href="#offers" onClick={() => setMenuOpen(false)}>Offers</a>
          <a href="#support" onClick={() => setMenuOpen(false)}>Support</a>
          <button className="sb-mytrips">
            <i className="bi bi-suitcase2" /> My Trips
          </button>
          <button className="sb-login">
            <i className="bi bi-person-circle" /> Login
          </button>
        </nav>
        <button className="sb-nav-toggle" aria-label="Menu" onClick={() => setMenuOpen((o) => !o)}>
          <i className="bi bi-list" />
        </button>
      </div>
    </header>
  );
}
