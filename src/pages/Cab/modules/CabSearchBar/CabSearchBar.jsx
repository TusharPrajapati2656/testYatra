import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import carHero from "../../../../assets/ui/assets/img/menu/car.jpg";
import {
  cabLocations,
  cabTripTypes,
  defaultCabSearch,
} from "../../shared/cabData";
import "./CabSearchBar.css";

const NAV_TABS = [
  { id: "flights", label: "Flights", icon: "bi-airplane", path: "/" },
  { id: "hotels", label: "Hotels", icon: "bi-building", path: "/hotels" },
  { id: "packages", label: "Packages", icon: "bi-map", path: "/packages" },
  { id: "visa", label: "Visa", icon: "bi-passport", path: "/visa" },
  { id: "cabs", label: "Cabs", icon: "bi-car-front", path: "/cabs" },
];

export default function CabSearchBar({ search, setSearch }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(search || defaultCabSearch);

  const updateField = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    setSearch?.(form);
    navigate("/cab-results", { state: form });
  };

  return (
    <div className="cab-page">
      <Header />
      <section
        className="cab-hero"
        style={{
          backgroundImage: `linear-gradient(105deg, rgba(10, 35, 31, .88), rgba(151, 91, 34, .48)), url(${carHero})`,
        }}
      >
        <div className="cab-search-shell">
          <form className="cab-search-card" onSubmit={submit}>
            <div className="cab-nav-row">
              {NAV_TABS.map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  className={`cab-nav-tab ${tab.id === "cabs" ? "cab-nav-active" : ""}`}
                  onClick={() => navigate(tab.path)}
                >
                  <i className={`bi ${tab.icon}`} />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="cab-trip-row">
              {cabTripTypes.map((trip) => (
                <label
                  className={form.tripType === trip.key ? "cab-trip-active" : ""}
                  key={trip.key}
                >
                  <input
                    type="radio"
                    name="tripType"
                    checked={form.tripType === trip.key}
                    onChange={() => updateField("tripType", trip.key)}
                  />
                  {trip.label}
                </label>
              ))}
            </div>

            <div className="cab-fields">
              <label className="cab-field">
                <span>Pickup location</span>
                <input
                  list="cab-locations"
                  value={form.pickup}
                  onChange={(event) => updateField("pickup", event.target.value)}
                  placeholder="Enter pickup"
                />
              </label>
              <button
                type="button"
                className="cab-swap"
                aria-label="Swap pickup and drop"
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    pickup: current.drop,
                    drop: current.pickup,
                  }))
                }
              >
                <i className="bi bi-arrow-left-right" />
              </button>
              <label className="cab-field">
                <span>Drop location</span>
                <input
                  list="cab-locations"
                  value={form.drop}
                  onChange={(event) => updateField("drop", event.target.value)}
                  placeholder="Enter drop"
                />
              </label>
              <label className="cab-field cab-date-field">
                <span>Pickup date</span>
                <input
                  type="date"
                  value={form.pickupDate}
                  onChange={(event) => updateField("pickupDate", event.target.value)}
                />
              </label>
              <label className="cab-field cab-date-field">
                <span>Pickup time</span>
                <input
                  type="time"
                  value={form.pickupTime}
                  onChange={(event) => updateField("pickupTime", event.target.value)}
                />
              </label>
            </div>

            <datalist id="cab-locations">
              {cabLocations.map((location) => (
                <option value={location} key={location} />
              ))}
            </datalist>

            <div className="cab-search-actions">
              <div>
                <b>Instant cab search</b>
                <span>Mock fares, live-looking ETA and driver details.</span>
              </div>
              <button className="sb-btn sb-btn-primary sb-btn-lg" type="submit">
                <i className="bi bi-search" />
                Search Cabs
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
