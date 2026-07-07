import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Stepper from "../../../../components/common/Stepper/Stepper";
import { hotelListData, PACKAGE_STEPS } from "../../shared/packageData";
import "./HotelList.css";

const ALL_AMENITIES = ["WiFi", "Pool", "Breakfast", "AC", "Sea View", "Spa", "Gym", "Private Pool"];

const PRICE_BUCKETS = [
  { key: "any", label: "Any Price" },
  { key: "under6", label: "Under ₹6,000" },
  { key: "6to10", label: "₹6,000 – ₹10,000" },
  { key: "over10", label: "₹10,000+" },
];

function matchesPrice(price, bucket) {
  if (bucket === "under6") return price < 6000;
  if (bucket === "6to10") return price >= 6000 && price <= 10000;
  if (bucket === "over10") return price > 10000;
  return true;
}

export default function HotelList({ booking, setBooking, customize, setCustomize }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const [stars, setStars] = useState([]);
  const [priceBucket, setPriceBucket] = useState("any");
  const [amenities, setAmenities] = useState([]);
  const [sortBy, setSortBy] = useState("recommended");

  const toggleStar = (s) => setStars((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  const toggleAmenity = (a) => setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  const clearFilters = () => {
    setStars([]);
    setPriceBucket("any");
    setAmenities([]);
    setSortBy("recommended");
  };

  const hotels = useMemo(() => {
    let list = hotelListData.filter((h) => {
      if (stars.length && !stars.includes(h.stars)) return false;
      if (!matchesPrice(h.pricePerNight, priceBucket)) return false;
      if (amenities.length && !amenities.every((a) => h.amenities.includes(a))) return false;
      return true;
    });
    if (sortBy === "price_low") list = [...list].sort((a, b) => a.pricePerNight - b.pricePerNight);
    if (sortBy === "price_high") list = [...list].sort((a, b) => b.pricePerNight - a.pricePerNight);
    if (sortBy === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [stars, priceBucket, amenities, sortBy]);

  const selectHotel = (hotel) => {
    setBooking((b) => ({
      ...b,
      hotelId: hotel.id,
      hotelName: hotel.name,
      hotelLocation: hotel.location,
      hotelStars: hotel.stars,
      hotelRating: hotel.rating,
      hotelImage: hotel.image,
      hotelPricePerNight: hotel.pricePerNight,
    }));
    if (setCustomize) {
      setCustomize((c) => ({ ...c, hotel: hotel.name }));
    }
    navigate(`/package/${id}`);
  };

  return (
    <>
      <Stepper steps={PACKAGE_STEPS} currentStep={1} variant="banded" />
      <div className="sb-wrap sb-page-band">
        <span className="sb-pill">Step 1 of 8</span>
        <h1>Choose your hotel</h1>
        <p className="sb-lead-dark">Pick a stay for your Goa trip — filter by star rating, price and amenities to find your perfect fit.</p>
      </div>

      <div className="sb-hotel-layout">
        <aside className="sb-card sb-filter-panel">
          <div className="sb-filter-head">
            <h4><i className="bi bi-sliders" /> Filters</h4>
            <button className="sb-filter-clear" onClick={clearFilters}>Clear all</button>
          </div>

          <div className="sb-filter-group">
            <label>Star Rating</label>
            <div className="sb-chip-toggle-row">
              {[3, 4, 5].map((s) => (
                <span
                  key={s}
                  className={`sb-chip-toggle ${stars.includes(s) ? "sb-active" : ""}`}
                  onClick={() => toggleStar(s)}
                >
                  {s}★
                </span>
              ))}
            </div>
          </div>

          <div className="sb-filter-group">
            <label>Price per Night</label>
            <div className="sb-radio-list">
              {PRICE_BUCKETS.map((b) => (
                <label key={b.key} className="sb-radio-row">
                  <input
                    type="radio"
                    name="priceBucket"
                    checked={priceBucket === b.key}
                    onChange={() => setPriceBucket(b.key)}
                  />
                  {b.label}
                </label>
              ))}
            </div>
          </div>

          <div className="sb-filter-group">
            <label>Amenities</label>
            <div className="sb-radio-list">
              {ALL_AMENITIES.map((a) => (
                <label key={a} className="sb-radio-row">
                  <input type="checkbox" checked={amenities.includes(a)} onChange={() => toggleAmenity(a)} />
                  {a}
                </label>
              ))}
            </div>
          </div>
        </aside>

        <div>
          <div className="sb-hotel-toolbar">
            <span>{hotels.length} hotel{hotels.length !== 1 ? "s" : ""} found</span>
            <div className="sb-field-block" style={{ marginBottom: 0, width: 220 }}>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="recommended">Sort: Recommended</option>
                <option value="price_low">Sort: Price (Low to High)</option>
                <option value="price_high">Sort: Price (High to Low)</option>
                <option value="rating">Sort: Rating</option>
              </select>
            </div>
          </div>

          {hotels.length === 0 && (
            <div className="sb-card sb-hotel-empty">
              <i className="bi bi-search" />
              <h4>No hotels match your filters</h4>
              <p>Try adjusting or clearing your filters to see more options.</p>
              <button className="sb-btn sb-btn-outline" onClick={clearFilters}>Clear filters</button>
            </div>
          )}

          {hotels.map((h) => (
            <div className="sb-card sb-hotel-card" key={h.id}>
              <div className="sb-hotel-img" style={{ backgroundImage: `url('${h.image}')` }}>
                {h.badge && <span className="sb-badge">{h.badge}</span>}
              </div>
              <div className="sb-hotel-body">
                <div className="sb-hotel-body-top">
                  <div>
                    <h3>{h.name}</h3>
                    <p className="sb-pkg-meta"><i className="bi bi-geo-alt" /> {h.location} · {h.stars}★ Hotel</p>
                  </div>
                  <span className="sb-pill sb-rating-pill">
                    <i className="bi bi-star-fill" /> {h.rating} <small>({h.reviews})</small>
                  </span>
                </div>
                <div className="sb-chip-list">
                  {h.amenities.map((a) => (
                    <span className="sb-chip" key={a}>{a}</span>
                  ))}
                </div>
                <div className="sb-hotel-foot">
                  <div>
                    <span className="sb-price">₹{h.pricePerNight.toLocaleString("en-IN")}<small>/night</small></span>
                  </div>
                  <button className="sb-btn sb-btn-primary" onClick={() => selectHotel(h)}>Select Hotel</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
