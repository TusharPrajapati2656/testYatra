import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import "./ProfileSection.css";

export default function ProfileSection({ title = "Your Travel Profile & Account" }) {
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.first_name ||
    user?.email?.split("@")[0] ||
    "Traveler";

  const email = user?.email || "";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <section className="common-profile-section">
      <div className="common-profile-container">
        <div className="common-profile-header">
          <span className="common-profile-tag">MY ACCOUNT</span>
          <h2 className="common-profile-title">{title}</h2>
          <p className="common-profile-subtitle">
            Manage your personal profile, check bookings, view wallet cash, and access saved wishlist items anytime.
          </p>
        </div>

        {user ? (
          <div className="common-profile-card">
            <div className="common-profile-user-info">
              <div className="common-profile-avatar">{initial}</div>
              <div className="common-profile-user-details">
                <h3>Welcome back, {displayName}!</h3>
                <p>{email || "Yatra Verified Traveler"}</p>
                <span className="common-profile-badge">
                  <i className="bi bi-patch-check-fill" /> Verified Account
                </span>
              </div>
            </div>

            <div className="common-profile-actions">
              <button
                type="button"
                className="common-profile-btn primary"
                onClick={() => navigate("/profile")}
              >
                <i className="bi bi-person-fill" /> My Profile
              </button>
              <button
                type="button"
                className="common-profile-btn"
                onClick={() => navigate("/bookings")}
              >
                <i className="bi bi-suitcase2-fill" /> My Bookings
              </button>
              <button
                type="button"
                className="common-profile-btn"
                onClick={() => navigate("/wallet")}
              >
                <i className="bi bi-wallet2" /> My Wallet
              </button>
              <button
                type="button"
                className="common-profile-btn"
                onClick={() => navigate("/wishlist")}
              >
                <i className="bi bi-heart-fill" /> My Wishlist
              </button>
            </div>
          </div>
        ) : (
          <div className="common-profile-guest-card">
            <div className="common-profile-guest-info">
              <div className="common-profile-guest-icon">
                <i className="bi bi-person-circle" />
              </div>
              <div>
                <h3>Unlock Your Complete Travel Experience</h3>
                <p>Log in to access your profile, track bookings, use promo wallet cash & view saved favorites.</p>
              </div>
            </div>
            <div className="common-profile-guest-actions">
              <button
                type="button"
                className="common-profile-btn primary"
                onClick={() => openAuth("login")}
              >
                <i className="bi bi-box-arrow-in-right" /> Log In
              </button>
              <button
                type="button"
                className="common-profile-btn outline"
                onClick={() => openAuth("signup")}
              >
                Sign Up
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
