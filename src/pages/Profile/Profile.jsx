import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  MdEdit,
  MdCameraAlt,
  MdLocationOn,
  MdEmail,
  MdPhone,
  MdCalendarMonth,
  MdStar,
  MdFlightTakeoff,
  MdHotel,
  MdDirectionsCar,
  MdCardTravel,
  MdSettings,
  MdLock,
  MdNotifications,
  MdLogout,
  MdVerified,
  MdFavorite,
  MdTimeline,
  MdBookOnline,
  MdPerson,
  MdClose,
  MdCheck,
  MdSecurity,
  MdHealthAndSafety,
  MdShield,
  MdDarkMode,
  MdLightMode,
  MdPeople,
  MdAdd,
  MdDelete,
  MdCardGiftcard,
  MdPersonAdd,
  MdChevronRight,
  MdDevices,
  MdInfoOutline,
} from "react-icons/md";
import Header from "../../components/common/Header/Header";
import Footer from "../../components/common/Footer/Footer";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import walletBonus from "../../assets/wallet-bonus.png";
import "./Profile.css";

/* ────────── static fallback data ────────── */
const defaultCover =
  "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1400&h=400&fit=crop&crop=bottom";

const staticFavourites = [
  {
    id: 1,
    title: "Taj Lake Palace",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=280&fit=crop",
    rating: 4.9,
    location: "Udaipur, India",
    price: "₹18,500",
    discount: "15%",
    type: "hotel",
  },
  {
    id: 2,
    title: "Kerala Backwaters",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400&h=280&fit=crop",
    rating: 4.8,
    location: "Alleppey, India",
    price: "₹12,200",
    discount: "20%",
    type: "package",
  },
  {
    id: 3,
    title: "Goa Beach Resort",
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&h=280&fit=crop",
    rating: 4.7,
    location: "Goa, India",
    price: "₹9,800",
    discount: null,
    type: "hotel",
  },
  {
    id: 4,
    title: "Manali Adventure Trip",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&h=280&fit=crop",
    rating: 4.6,
    location: "Manali, India",
    price: "₹14,500",
    discount: "10%",
    type: "package",
  },
];

const staticTimeline = [
  {
    id: 1,
    icon: <MdFlightTakeoff />,
    color: "#2563eb",
    title: "Flight booked to Goa",
    subtitle: "Delhi → Goa · IndiGo 6E-204",
    date: "15 Jul 2026",
    status: "completed",
  },
  {
    id: 2,
    icon: <MdHotel />,
    color: "#7c3aed",
    title: "Hotel reserved",
    subtitle: "The Leela Goa · 3 nights",
    date: "12 Jul 2026",
    status: "completed",
  },
  {
    id: 3,
    icon: <MdDirectionsCar />,
    color: "#059669",
    title: "Cab booked",
    subtitle: "Airport pickup · Sedan",
    date: "10 Jul 2026",
    status: "upcoming",
  },
  {
    id: 4,
    icon: <MdCardTravel />,
    color: "#ea580c",
    title: "Holiday package viewed",
    subtitle: "Rajasthan Royal Tour · 5D/4N",
    date: "5 Jul 2026",
    status: "viewed",
  },
];

const TABS = [
  { key: "profile", label: "My Profile", icon: <MdPerson /> },
  { key: "travellers", label: "Saved Travellers", icon: <MdPeople /> },
  { key: "devices", label: "Logged In Devices", icon: <MdDevices /> },
  { key: "settings", label: "Settings", icon: <MdSettings /> },
];

const CustomDropdown = ({ options, value, onChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="mmt-custom-dropdown" ref={dropdownRef}>
      <div 
        className="mmt-cd-selected" 
        onClick={() => setIsOpen(!isOpen)}
      >
        {value || placeholder}
        <MdChevronRight className={`mmt-cd-icon ${isOpen ? 'open' : ''}`} />
      </div>
      {isOpen && (
        <div className="mmt-cd-options">
          {options.map((opt, i) => (
            <div 
              key={i} 
              className={`mmt-cd-option ${value === opt.value ? 'selected' : ''}`}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function Profile() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [activeTab, setActiveTab] = useState("profile");

  const countryOptions = [
    { label: "India", value: "India" },
    { label: "USA", value: "USA" },
    { label: "UK", value: "UK" },
    { label: "Canada", value: "Canada" },
    { label: "Australia", value: "Australia" },
    { label: "UAE", value: "UAE" },
    { label: "Singapore", value: "Singapore" },
    { label: "Malaysia", value: "Malaysia" },
    { label: "Germany", value: "Germany" },
    { label: "France", value: "France" },
    { label: "Japan", value: "Japan" },
    { label: "China", value: "China" },
    { label: "South Africa", value: "South Africa" },
    { label: "New Zealand", value: "New Zealand" },
    { label: "Italy", value: "Italy" },
    { label: "Spain", value: "Spain" },
    { label: "Brazil", value: "Brazil" },
    { label: "Nepal", value: "Nepal" },
    { label: "Sri Lanka", value: "Sri Lanka" },
    { label: "Bangladesh", value: "Bangladesh" },
  ];

  const stateOptions = [
    { label: "Andhra Pradesh", value: "Andhra Pradesh" },
    { label: "Arunachal Pradesh", value: "Arunachal Pradesh" },
    { label: "Assam", value: "Assam" },
    { label: "Bihar", value: "Bihar" },
    { label: "Chhattisgarh", value: "Chhattisgarh" },
    { label: "Goa", value: "Goa" },
    { label: "Gujarat", value: "Gujarat" },
    { label: "Haryana", value: "Haryana" },
    { label: "Himachal Pradesh", value: "Himachal Pradesh" },
    { label: "Jharkhand", value: "Jharkhand" },
    { label: "Karnataka", value: "Karnataka" },
    { label: "Kerala", value: "Kerala" },
    { label: "Madhya Pradesh", value: "Madhya Pradesh" },
    { label: "Maharashtra", value: "Maharashtra" },
    { label: "Manipur", value: "Manipur" },
    { label: "Meghalaya", value: "Meghalaya" },
    { label: "Mizoram", value: "Mizoram" },
    { label: "Nagaland", value: "Nagaland" },
    { label: "Odisha", value: "Odisha" },
    { label: "Punjab", value: "Punjab" },
    { label: "Rajasthan", value: "Rajasthan" },
    { label: "Sikkim", value: "Sikkim" },
    { label: "Tamil Nadu", value: "Tamil Nadu" },
    { label: "Telangana", value: "Telangana" },
    { label: "Tripura", value: "Tripura" },
    { label: "Uttar Pradesh", value: "Uttar Pradesh" },
    { label: "Uttarakhand", value: "Uttarakhand" },
    { label: "West Bengal", value: "West Bengal" },
    { label: "Delhi", value: "Delhi" },
    { label: "Jammu and Kashmir", value: "Jammu and Kashmir" },
    { label: "Chandigarh", value: "Chandigarh" }
  ];

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: "sourab",
    lastName: "singh",
    gender: "Male",
    birthday: "2026-07-25",
    nationality: "India",
    maritalStatus: "",
    anniversary: "",
    city: "Faridabad",
    state: "",
    phone: "+91-9536347862",
    passportNo: "",
    expiryDate: "",
    issuingCountry: "",
    panCard: "",
  });
  const [insurance, setInsurance] = useState({
    domHotel: false,
    domFlight: false,
    intHotel: false,
    intFlight: false,
  });
  const [hasChanges, setHasChanges] = useState(false);

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleInsuranceChange = (field) => {
    setInsurance(prev => ({ ...prev, [field]: !prev[field] }));
    setHasChanges(true);
  };


  const [coTravellers, setCoTravellers] = useState([
    { id: 1, name: "Anita Sharma", relation: "Spouse", dob: "1990-05-12" },
    { id: 2, name: "Rahul Sharma", relation: "Child", dob: "2015-08-20" },
  ]);
  const [savedMsg, setSavedMsg] = useState(false);
  const coverInputRef = useRef(null);
  const avatarInputRef = useRef(null);
  const [coverUrl, setCoverUrl] = useState(defaultCover);
  const [avatarUrl, setAvatarUrl] = useState(null);
  
  // Theme state
  const [theme, setTheme] = useState(() => localStorage.getItem("yatra-theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("yatra-theme", theme);
  }, [theme]);

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Guest";

  const email = user?.email || "guest@yatra.com";
  const joinDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      })
    : "July 2026";

  const initial = displayName.charAt(0).toUpperCase();

  useEffect(() => {
    setProfileData((p) => ({
      ...p,
      displayName: displayName,
    }));
  }, [displayName]);

  /* fetch bookings when that tab is active */
  useEffect(() => {
    if (activeTab !== "bookings") return;
    setBookingsLoading(true);
    api
      .get("/api/bookings")
      .then(({ data }) => {
        setBookings(Array.isArray(data?.bookings) ? data.bookings : []);
      })
      .catch(() => setBookings([]))
      .finally(() => setBookingsLoading(false));
  }, [activeTab]);

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setCoverUrl(URL.createObjectURL(file));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setAvatarUrl(URL.createObjectURL(file));
  };

  const handleSaveProfile = () => {
    setEditMode(false);
    setSavedMsg(true);
    setHasChanges(false);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const typeIcons = {
    flight: "bi-airplane",
    hotel: "bi-building",
    bus: "bi-bus-front",
    package: "bi-briefcase",
    cab: "bi-car-front",
  };

  /* ──── Tab Content Renderers ──── */

  const renderTimeline = () => (
    <div className="pf-timeline">
      <h3 className="pf-section-title">Recent Activity</h3>
      <div className="pf-timeline-list">
        {staticTimeline.map((item) => (
          <div className="pf-timeline-item" key={item.id}>
            <div
              className="pf-timeline-dot"
              style={{ background: item.color }}
            >
              {item.icon}
            </div>
            <div className="pf-timeline-body">
              <div className="pf-timeline-row">
                <h4>{item.title}</h4>
                <span className={`pf-tl-status pf-tl-status--${item.status}`}>
                  {item.status}
                </span>
              </div>
              <p>{item.subtitle}</p>
              <small>{item.date}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderBookings = () => (
    <div className="pf-bookings">
      <h3 className="pf-section-title">
        Booking History
        {bookings.length > 0 && (
          <span className="pf-count-badge">{bookings.length}</span>
        )}
      </h3>
      {bookingsLoading && (
        <div className="pf-empty-state">
          <div className="pf-spinner" />
          <p>Loading bookings…</p>
        </div>
      )}
      {!bookingsLoading && bookings.length === 0 && (
        <div className="pf-empty-state">
          <MdBookOnline className="pf-empty-icon" />
          <h4>No bookings yet</h4>
          <p>Your confirmed trips will appear here.</p>
          <button
            className="pf-action-btn"
            onClick={() => navigate("/")}
          >
            Start Exploring
          </button>
        </div>
      )}
      {!bookingsLoading && bookings.length > 0 && (
        <div className="pf-bookings-grid">
          {bookings.map((b) => (
            <div
              className="pf-booking-card"
              key={b.id}
              onClick={() => navigate(`/bookings/${b.id}`)}
            >
              <span className={`pf-booking-icon pf-booking-icon--${b.type}`}>
                <i className={`bi ${typeIcons[b.type] || "bi-ticket-perforated"}`} />
              </span>
              <div className="pf-booking-info">
                <strong>{b.title || b.bookingRef || "Booking"}</strong>
                <small>{b.subtitle || b.pnr || ""}</small>
              </div>
              <div className="pf-booking-meta">
                <span className={`pf-booking-status pf-booking-status--${b.status}`}>
                  {b.status}
                </span>
                {b.amount != null && (
                  <strong className="pf-booking-amount">
                    ₹{Number(b.amount).toLocaleString("en-IN")}
                  </strong>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderFavourites = () => (
    <div className="pf-favourites">
      <h3 className="pf-section-title">
        My Favourites
        <span className="pf-count-badge">{staticFavourites.length}</span>
      </h3>
      <div className="pf-fav-grid">
        {staticFavourites.map((fav) => (
          <div className="pf-fav-card" key={fav.id}>
            <div className="pf-fav-img">
              <img src={fav.image} alt={fav.title} loading="lazy" />
              <button className="pf-fav-heart pf-fav-heart--active">
                <MdFavorite />
              </button>
              {fav.discount && (
                <span className="pf-fav-discount">{fav.discount} OFF</span>
              )}
            </div>
            <div className="pf-fav-body">
              <h4>{fav.title}</h4>
              <div className="pf-fav-meta">
                <span>
                  <MdStar className="pf-star" /> {fav.rating}
                </span>
                <span>
                  <MdLocationOn /> {fav.location}
                </span>
              </div>
              <div className="pf-fav-price">
                <strong>{fav.price}</strong>
                <small>/night</small>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="pf-settings">
      <h3 className="pf-section-title">Account Settings</h3>
      <div className="pf-settings-grid">
        {/* Profile Info */}
        <div className="pf-settings-card">
          <div className="pf-settings-card-header">
            <div className="pf-settings-card-icon" style={{ background: "#eff6ff", color: "#2563eb" }}>
              <MdPerson />
            </div>
            <div>
              <h4>Profile Information</h4>
              <p>Update your personal details</p>
            </div>
            <button
              className="pf-edit-toggle"
              onClick={() => setEditMode(!editMode)}
            >
              {editMode ? <MdClose /> : <MdEdit />}
              {editMode ? "Cancel" : "Edit"}
            </button>
          </div>
          <div className="pf-settings-form">
            <div className="pf-field">
              <label>Full Name</label>
              <input
                type="text"
                value={profileData.displayName}
                disabled={!editMode}
                onChange={(e) =>
                  setProfileData((p) => ({ ...p, displayName: e.target.value }))
                }
              />
            </div>
            <div className="pf-field">
              <label>Email</label>
              <input type="email" value={email} disabled />
            </div>
            <div className="pf-field">
              <label>Phone</label>
              <input
                type="tel"
                value={profileData.phone}
                placeholder="+91 XXXXX XXXXX"
                disabled={!editMode}
                onChange={(e) =>
                  setProfileData((p) => ({ ...p, phone: e.target.value }))
                }
              />
            </div>
            <div className="pf-field">
              <label>Location</label>
              <input
                type="text"
                value={profileData.location}
                placeholder="City, Country"
                disabled={!editMode}
                onChange={(e) =>
                  setProfileData((p) => ({ ...p, location: e.target.value }))
                }
              />
            </div>
            <div className="pf-field">
              <label>Birthday</label>
              <input
                type="date"
                value={profileData.birthday}
                disabled={!editMode}
                onChange={(e) =>
                  setProfileData((p) => ({ ...p, birthday: e.target.value }))
                }
              />
            </div>
            <div className="pf-field">
              <label>Gender</label>
              <select
                value={profileData.gender}
                disabled={!editMode}
                onChange={(e) =>
                  setProfileData((p) => ({ ...p, gender: e.target.value }))
                }
                className="pf-select"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="pf-field">
              <label>Marital Status</label>
              <select
                value={profileData.maritalStatus}
                disabled={!editMode}
                onChange={(e) =>
                  setProfileData((p) => ({ ...p, maritalStatus: e.target.value }))
                }
                className="pf-select"
              >
                <option value="">Select Status</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
              </select>
            </div>
            {editMode && (
              <button className="pf-save-btn" onClick={handleSaveProfile}>
                <MdCheck /> Save Changes
              </button>
            )}
            {savedMsg && (
              <span className="pf-saved-msg">
                <MdCheck /> Profile saved successfully!
              </span>
            )}
          </div>
        </div>

        {/* Security */}
        <div className="pf-settings-card">
          <div className="pf-settings-card-header">
            <div className="pf-settings-card-icon" style={{ background: "#fef3c7", color: "#d97706" }}>
              <MdLock />
            </div>
            <div>
              <h4>Security</h4>
              <p>Password & login settings</p>
            </div>
          </div>
          <div className="pf-settings-actions">
            <button className="pf-settings-action-btn">Change Password</button>
            <button className="pf-settings-action-btn">Two-Factor Authentication</button>
          </div>
        </div>

        {/* Appearance */}
        <div className="pf-settings-card">
          <div className="pf-settings-card-header">
            <div className="pf-settings-card-icon" style={{ background: "var(--theme-icon-bg, #f3e8ff)", color: "var(--theme-icon-color, #9333ea)" }}>
              {theme === "dark" ? <MdDarkMode /> : <MdLightMode />}
            </div>
            <div>
              <h4>Appearance</h4>
              <p>Customize the visual theme</p>
            </div>
          </div>
          <div className="pf-settings-actions">
            <button 
              className={`pf-settings-action-btn ${theme === "light" ? "active-theme-btn" : ""}`}
              onClick={() => setTheme("light")}
            >
              <MdLightMode /> Light
            </button>
            <button 
              className={`pf-settings-action-btn ${theme === "dark" ? "active-theme-btn" : ""}`}
              onClick={() => setTheme("dark")}
            >
              <MdDarkMode /> Dark
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="pf-settings-card">
          <div className="pf-settings-card-header">
            <div className="pf-settings-card-icon" style={{ background: "#ecfdf5", color: "#059669" }}>
              <MdNotifications />
            </div>
            <div>
              <h4>Notifications</h4>
              <p>Email & push preferences</p>
            </div>
          </div>
          <div className="pf-settings-actions">
            <button className="pf-settings-action-btn">Email Notifications</button>
            <button className="pf-settings-action-btn">Push Notifications</button>
          </div>
        </div>

        {/* Logout */}
        <div className="pf-settings-card pf-settings-card--danger">
          <div className="pf-settings-card-header">
            <div className="pf-settings-card-icon" style={{ background: "#fef2f2", color: "#dc2626" }}>
              <MdLogout />
            </div>
            <div>
              <h4>Sign Out</h4>
              <p>Log out of your account</p>
            </div>
          </div>
          <div className="pf-settings-actions">
            <button className="pf-logout-btn" onClick={handleLogout}>
              <MdLogout /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderInsurance = () => (
    <div className="pf-insurance">
      <h3 className="pf-section-title">Travel Insurance</h3>
      <div className="pf-empty-state" style={{ textAlign: "center", padding: "4rem" }}>
        <MdHealthAndSafety style={{ fontSize: "4rem", color: "#94a3b8", marginBottom: "1rem" }} />
        <h4>Coming Soon</h4>
        <p>We are currently updating our travel insurance plans.</p>
      </div>
    </div>
  );

  const handleDeleteTraveller = (id) => {
    if (window.confirm("Are you sure you want to remove this co-traveller?")) {
      setCoTravellers((prev) => prev.filter((t) => t.id !== id));
    }
  };

  const renderTravellers = () => (
    <div className="pf-travellers">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h3 className="pf-section-title" style={{ margin: 0 }}>Save Co-Travellers</h3>
        <button className="pf-ins-buy pf-ins-buy--primary" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <MdAdd /> Add New Traveller
        </button>
      </div>
      <p style={{ color: "#64748b", fontSize: "1.4rem", marginBottom: "2rem" }}>
        You have {coTravellers.length} saved traveller(s). Saving traveller details makes booking faster.
      </p>

      <div className="pf-insurance-grid pf-travellers-grid">
        {coTravellers.map((traveller) => (
          <div className="pf-ins-card" key={traveller.id} style={{ padding: "2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
              <div className="pf-avatar-initial" style={{ width: "5rem", height: "5rem", background: "#f1f5f9", color: "#2563eb", fontSize: "2rem", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {traveller.name.charAt(0)}
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: "1.6rem", color: "#0f172a", fontWeight: "700" }}>{traveller.name}</h4>
                <p style={{ margin: "0.4rem 0 0", fontSize: "1.3rem", color: "#64748b" }}>{traveller.relation} • {traveller.dob}</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: "1rem" }}>
              <button
                className="pf-icon-circle-btn"
                title="Edit Traveller"
              >
                <MdEdit size={16} />
              </button>
              <button
                className="pf-icon-circle-btn pf-icon-circle-btn--danger"
                title="Delete Traveller"
                onClick={() => handleDeleteTraveller(traveller.id)}
              >
                <MdDelete size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderDevices = () => (
    <div className="pf-devices">
      <h3 className="pf-section-title">Logged In Devices</h3>
      <div className="pf-settings-card">
        <div className="pf-settings-card-header">
          <div className="pf-settings-card-icon" style={{ background: "#e0f2fe", color: "#0284c7" }}>
            <MdDevices />
          </div>
          <div>
            <h4>Current Device</h4>
            <p>Windows • Chrome browser</p>
          </div>
        </div>
        <div className="pf-settings-actions">
          <button className="pf-settings-action-btn" style={{ color: "#10b981" }}>
            <MdCheck /> Active Now
          </button>
        </div>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="mmt-profile-section">
      <div className="mmt-profile-header-bar">
        <h2 className="mmt-section-title">My Profile</h2>
        <button className="mmt-save-btn" disabled={!hasChanges} onClick={handleSaveProfile} style={{ cursor: hasChanges ? 'pointer' : 'not-allowed', background: hasChanges ? '#008cff' : '#d1d5db', color: hasChanges ? '#fff' : '#4b5563' }}>SAVE</button>
      </div>

      <div className="mmt-personalize-banner">
        <div className="mmt-banner-icon">
          <MdCardTravel size={28} />
        </div>
        <div className="mmt-banner-text">
          <strong>Let's personalize your travel!</strong>
          <p>Confirm your City to help us plan better trips for you!</p>
        </div>
        <div className="mmt-banner-action">
          <select className="mmt-banner-select" value={profileData.city} onChange={(e) => handleInputChange('city', e.target.value)}>
            <option value="Faridabad">Faridabad</option>
            <option value="New Delhi">New Delhi</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Bangalore">Bangalore</option>
          </select>
          <button className="mmt-banner-btn" onClick={() => handleSaveProfile()}>Confirm City</button>
        </div>
      </div>

      <div className="mmt-form-section">
        <h3 className="mmt-form-section-title">General Information</h3>
        <div className="mmt-form-grid">
          <div className="mmt-form-field">
            <label>FIRST & MIDDLE NAME</label>
            <input type="text" value={profileData.firstName} onChange={(e) => handleInputChange('firstName', e.target.value)} />
          </div>
          <div className="mmt-form-field">
            <label>LAST NAME</label>
            <input type="text" value={profileData.lastName} onChange={(e) => handleInputChange('lastName', e.target.value)} />
          </div>
          <div className="mmt-form-field">
            <label>GENDER</label>
            <CustomDropdown 
              options={[{label: 'Male', value: 'Male'}, {label: 'Female', value: 'Female'}, {label: 'Other', value: 'Other'}]} 
              value={profileData.gender} 
              onChange={(val) => handleInputChange('gender', val)}
              placeholder="Select Gender"
            />
          </div>
          <div className="mmt-form-field">
            <label>DATE OF BIRTH</label>
            <input type="date" value={profileData.birthday} onChange={(e) => handleInputChange('birthday', e.target.value)} />
          </div>
          <div className="mmt-form-field">
            <label>NATIONALITY</label>
            <CustomDropdown 
              options={countryOptions} 
              value={profileData.nationality} 
              onChange={(val) => handleInputChange('nationality', val)}
              placeholder="Select Nationality"
            />
          </div>
          <div className="mmt-form-field">
            <label>MARITAL STATUS</label>
            <CustomDropdown 
              options={[{label: 'Single', value: 'Single'}, {label: 'Married', value: 'Married'}]} 
              value={profileData.maritalStatus} 
              onChange={(val) => handleInputChange('maritalStatus', val)}
              placeholder="Select Status"
            />
          </div>
          <div className="mmt-form-field">
            <label>ANNIVERSARY</label>
            <input type="date" value={profileData.anniversary} onChange={(e) => handleInputChange('anniversary', e.target.value)} />
          </div>
          <div className="mmt-form-field">
            <label>CITY OF RESIDENCE</label>
            <input type="text" value={profileData.city} onChange={(e) => handleInputChange('city', e.target.value)} />
          </div>
          <div className="mmt-form-field mmt-form-field--state">
            <label>STATE</label>
            <CustomDropdown 
              options={stateOptions} 
              value={profileData.state} 
              onChange={(val) => handleInputChange('state', val)}
              placeholder="Select State"
            />
            <small>Required for GST purpose on your tax invoice</small>
          </div>
        </div>
      </div>

      <div className="mmt-form-section">
        <div className="mmt-form-section-header">
          <h3 className="mmt-form-section-title">Contact Details</h3>
        </div>
        <p className="mmt-form-section-subtitle">Add contact information to receive booking details & other alerts</p>
        <div className="mmt-form-grid">
          <div className="mmt-form-field mmt-form-field--verified">
            <label>MOBILE NUMBER</label>
            <div className="mmt-verified-input">
              <input type="text" value={profileData.phone} onChange={(e) => handleInputChange('phone', e.target.value)} />
              <MdCheck size={20} className="mmt-check-icon" />
            </div>
          </div>
          <div className="mmt-form-field mmt-form-field--add">
            <button className="mmt-add-link">ADD EMAIL ID</button>
          </div>
        </div>
      </div>

      <div className="mmt-form-section">
        <h3 className="mmt-form-section-title">Documents Details</h3>
        <div className="mmt-form-grid">
          <div className="mmt-form-field">
            <label>PASSPORT NO.</label>
            <input type="text" value={profileData.passportNo} onChange={(e) => handleInputChange('passportNo', e.target.value)} />
          </div>
          <div className="mmt-form-field">
            <label>EXPIRY DATE</label>
            <input type="date" value={profileData.expiryDate} onChange={(e) => handleInputChange('expiryDate', e.target.value)} />
          </div>
          <div className="mmt-form-field">
            <label>ISSUING COUNTRY</label>
            <CustomDropdown 
              options={countryOptions} 
              value={profileData.issuingCountry} 
              onChange={(val) => handleInputChange('issuingCountry', val)}
              placeholder="Select Country"
            />
          </div>
          <div className="mmt-form-field">
            <label>PAN CARD NUMBER</label>
            <input type="text" value={profileData.panCard} onChange={(e) => handleInputChange('panCard', e.target.value)} />
          </div>
        </div>
        <p className="mmt-form-note"><strong>NOTE:</strong> Your PAN No. will only be used for international bookings as per RBI Guidelines</p>
      </div>

      <div className="mmt-form-section">
        <div className="mmt-form-section-header">
          <h3 className="mmt-form-section-title">Auto-Add Travel Insurance/Trip Secure</h3>
          <MdInfoOutline color="#008cff" size={20} />
        </div>
        <p className="mmt-form-section-subtitle">Set your default choice for travel insurance/trip secure to be added automatically on your future flights and hotel bookings.</p>
        
        <div className="mmt-insurance-card">
          <div className="mmt-insurance-row">
            <span className="mmt-ins-type">On booking a Domestic Hotel:</span>
            <span className="mmt-ins-desc">Add Trip Secure (Hotels)</span>
            <input type="checkbox" className="mmt-ins-checkbox" checked={insurance.domHotel} onChange={() => handleInsuranceChange('domHotel')} />
          </div>
          <div className="mmt-insurance-row">
            <span className="mmt-ins-type">On booking a Domestic Flight:</span>
            <span className="mmt-ins-desc">Add Trip Secure (Flights)</span>
            <input type="checkbox" className="mmt-ins-checkbox" checked={insurance.domFlight} onChange={() => handleInsuranceChange('domFlight')} />
          </div>
          <div className="mmt-insurance-row">
            <span className="mmt-ins-type">On booking an International Hotel:</span>
            <span className="mmt-ins-desc">Add International Travel & Medical Insurance (Hotels)</span>
            <input type="checkbox" className="mmt-ins-checkbox" checked={insurance.intHotel} onChange={() => handleInsuranceChange('intHotel')} />
          </div>
          <div className="mmt-insurance-row">
            <span className="mmt-ins-type">On booking an International Flight:</span>
            <span className="mmt-ins-desc">Add International Travel & Medical Insurance (Flights)</span>
            <input type="checkbox" className="mmt-ins-checkbox" checked={insurance.intFlight} onChange={() => handleInsuranceChange('intFlight')} />
          </div>
        </div>
      </div>
    </div>
  );

  const tabContent = {
    profile: renderProfile,
    travellers: renderTravellers,
    devices: renderDevices,
    settings: renderSettings,
  };

  return (
    <>
      <Header />
      <main className="mmt-profile-page">
        {/* ──── Cover + Avatar Hero ──── */}
        <section className="pf-hero">
          <div className="pf-cover">
            <img src={coverUrl} alt="Cover" />
            <button
              className="pf-cover-upload"
              onClick={() => coverInputRef.current?.click()}
            >
              <MdCameraAlt /> Upload Cover Photo
            </button>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleCoverChange}
            />
            
          </div>

          <div className="pf-hero-info">
            <div className="pf-avatar-wrapper">
              <div className="pf-avatar" onClick={() => avatarInputRef.current?.click()}>
                {avatarUrl ? (
                  <img src={avatarUrl} alt={displayName} />
                ) : (
                  <span className="pf-avatar-initial">{initial}</span>
                )}
                <div className="pf-avatar-overlay">
                  <MdCameraAlt />
                </div>
              </div>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleAvatarChange}
              />
            </div>

            <div className="pf-user-details">
              <div className="pf-name-row">
                <h1>{displayName}</h1>
                <MdVerified className="pf-verified-badge" />
              </div>
              <div className="pf-user-meta">
                <span>
                  <MdEmail /> {email}
                </span>
                {profileData.location && (
                  <span>
                    <MdLocationOn /> {profileData.location}
                  </span>
                )}
                <span>
                  <MdCalendarMonth /> Joined {joinDate}
                </span>
                {profileData.phone && (
                  <span>
                    <MdPhone /> {profileData.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="mmt-profile-container">
          
          {/* ──── Left Sidebar ──── */}
          <aside className="mmt-sidebar">
            <nav className="mmt-nav-menu">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  className={`mmt-nav-item ${activeTab === tab.key ? "mmt-nav-item--active" : ""}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  <span className="mmt-nav-icon">{tab.icon}</span>
                  <span className="mmt-nav-label">{tab.label}</span>
                  
                  {/* Counts */}
                  {tab.key === "travellers" && coTravellers.length > 0 && (
                    <span className="mmt-nav-count">{coTravellers.length}</span>
                  )}
                  
                  <MdChevronRight className="mmt-nav-chevron" />
                </button>
              ))}
              <button className="mmt-nav-item mmt-nav-item--logout" onClick={handleLogout}>
                <span className="mmt-nav-icon"><MdLogout /></span>
                <span className="mmt-nav-label">Logout</span>
                <MdChevronRight className="mmt-nav-chevron" />
              </button>
            </nav>
          </aside>

          {/* ──── Right Content ──── */}
          <section className="mmt-content-area">
            {tabContent[activeTab]?.()}
          </section>
        </div>
      </main>

      {/* Success Toast */}
      {savedMsg && (
        <div className="mmt-save-toast">
          <MdCheck size={20} />
          Profile Updated Successfully
        </div>
      )}

      <Footer />
    </>
  );
}
