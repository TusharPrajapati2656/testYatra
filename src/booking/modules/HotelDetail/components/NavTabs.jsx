import { NAV_TABS } from "../constants";

export default function NavTabs({ activeTab, onChange, isVisible }) {
  return (
    <div className={`sb-hd-nav-tabs-wrapper ${isVisible ? "is-visible" : ""}`}>
      <div className="sb-hd-nav-tabs-inner">
        <nav className="sb-hd-nav-tabs" aria-label="Hotel sections">
          {NAV_TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className={activeTab === id ? "active" : ""}
              onClick={() => onChange(id)}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}