import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../../services/api";
import {
  money,
  dateLabel,
  defaultHotelSearch,
} from "../../shared/bookingData";
import "./HotelResults.css";
import Header from "../../../components/common/Header/Header";
import InternalLinkSection from "../../../components/common/InternalLinks/InternalLinkSection";
import PopularLinks from "../../../components/common/PopularLinks/PopularLinks";
import { useInternalLinks } from "../../../hooks/useInternalLinks";
import { INTERNAL_LINK_SECTIONS } from "../../../constants/internalLinkSections";

export default function HotelResults({
  setHotelSearch,
  hotelBooking,
  setHotelBooking,
}) {
  const hotelImage = (hotel) => hotel.imageUrl || `https://images.unsplash.com/photo-${[1566073771259,1564501049412,1542314831,1551882547,1578683010236][Math.abs(String(hotel.id).split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)) % 5]}?auto=format&fit=crop&w=1200&q=80`;
  const navigate = useNavigate();
  const location = useLocation();
  const currentSearch = location.state || defaultHotelSearch;
  const [sort, setSort] = useState("recommended");
  const [maxPrice, setMaxPrice] = useState(9000);
  const [starFilters, setStarFilters] = useState([]);
  const [freeBreakfast, setFreeBreakfast] = useState(false);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const popularCities = useInternalLinks(INTERNAL_LINK_SECTIONS.HOTEL_CITIES, { limit: 10 });

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Browsing results means the guest is choosing a (new) hotel, so any
  // hotel left over from a previous booking attempt should not carry
  // through to the guest-details/review/payment/ticket pages.
  useEffect(() => {
    if (hotelBooking?.hotel) {
      setHotelBooking({ hotel: null, nights: 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const loadHotels = async () => {
      setLoading(true);
      setError("");
      let search = currentSearch;
      if (!search.cityId && search.city) {
        const { data } = await api.get("/api/hotels/cities", { params: { query: search.city } });
        const match = (data.cities || []).find(
          (city) => city.city_name.toLowerCase() === search.city.toLowerCase(),
        ) || data.cities?.[0];
        if (match) search = { ...search, cityId: String(match.city_id) };
      }
      if (!search.cityId) throw new Error("Please select a valid hotel city.");
      setHotelSearch?.(search);

      const searchNights = Math.max(1, Math.ceil((new Date(search.checkOut) - new Date(search.checkIn)) / 86400000));
      const { data } = await api.get("/api/hotels/search", {
      params: {
        cityId: search.cityId,
        cityName: search.city,
        checkIn: search.checkIn,
        checkOut: search.checkOut,
        rooms: search.rooms,
        nights: searchNights,
        roomsJson: JSON.stringify(Array.from({ length: Math.max(1, Number(search.rooms) || 1) }, () => ({
          adults: Number(search.adults) || 1,
          children: Number(search.children) || 0,
          childAges: [],
        }))),
      },
      });
      setHotels(data.hotels || []);
    };
    loadHotels()
      .catch((requestError) => setError(requestError.response?.data?.error || requestError.message || "Hotels could not be loaded. Please try again."))
      .finally(() => setLoading(false));
  }, [currentSearch]);

  const nights = Math.max(
    1,
    Math.ceil(
      (new Date(currentSearch.checkOut) - new Date(currentSearch.checkIn)) /
        86400000,
    ),
  );

  const shown = useMemo(() => {
    let list = [...hotels];

    list = list.filter((hotel) => hotel.price <= maxPrice);

    if (starFilters.length) {
      list = list.filter((hotel) => starFilters.includes(String(Math.round(hotel.rating))));
    }

    if (freeBreakfast) {
      list = list.filter((hotel) => /breakfast/i.test(hotel.mealType || "") || hotel.amenities.includes("Breakfast"));
    }

    if (sort === "price") {
      list.sort((a, b) => a.price - b.price);
    }

    if (sort === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [hotels, maxPrice, starFilters, freeBreakfast, sort]);

  // Reset page when filters or sorting change
  useEffect(() => {
    setCurrentPage(1);
  }, [maxPrice, starFilters, freeBreakfast, sort]);

  // Pagination Logic
  const totalPages = Math.ceil(shown.length / itemsPerPage);
  const paginatedHotels = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return shown.slice(startIndex, startIndex + itemsPerPage);
  }, [shown, currentPage]);

  const toggleStar = (star) =>
    setStarFilters((v) =>
      v.includes(star) ? v.filter((x) => x !== star) : [...v, star],
    );

  const openHotel = (hotel) => {
    setHotelSearch(currentSearch);
    sessionStorage.setItem(`hotel-result:${hotel.id}`, JSON.stringify(hotel));
    navigate(`/hotels/${hotel.id}`);
  };

  return (
    <div className="sb-app-bg sb-hotel-bg">
      <div className="sb-hotel-bg-overlay" />
      <Header />
      <main className="sb-results-layout">
        <aside className="sb-filters">
          <div className="sb-filter-head">
            <h3>Filters</h3>
            <button
              onClick={() => {
                setStarFilters([]);
                setMaxPrice(9000);
                setFreeBreakfast(false);
              }}
            >
              Clear all
            </button>
          </div>
          <section>
            <h4>Star category</h4>
            {["5", "4", "3"].map((star) => (
              <label key={star}>
                <input
                  type="checkbox"
                  checked={starFilters.includes(star)}
                  onChange={() => toggleStar(star)}
                />
                <span>{star} star hotels</span>
              </label>
            ))}
          </section>
          <section>
            <h4>Popular filters</h4>
            <label>
              <input
                type="checkbox"
                checked={freeBreakfast}
                onChange={(e) => setFreeBreakfast(e.target.checked)}
              />
              <span>Breakfast included</span>
            </label>
          </section>
          <section>
            <h4>Price per night</h4>
            <input
              className="sb-range"
              type="range"
              min="2500"
              max="9000"
              step="250"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
            <div className="sb-price-range">
              <span>{money(2500)}</span>
              <b>{money(maxPrice)}</b>
            </div>
          </section>
        </aside>
        <section className="sb-flight-results">
          <div className="sb-result-head">
            <div>
              <h2>
                {shown.length} stays for {nights} night{nights > 1 ? "s" : ""}
              </h2>
              <p>Prices include hotel taxes and service fees</p>
            </div>
            <div className="sb-sort">
              Sort by{" "}
              {[
                ["recommended", "recommended"],
                ["price", "price"],
                ["rating", "rating"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  className={sort === id ? "active" : ""}
                  onClick={() => setSort(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {loading && <div className="sb-empty"><p>Searching available stays...</p></div>}
          {error && <div className="sb-empty"><h3>Unable to load hotels</h3><p>{error}</p></div>}
          
          <div className="sb-hotel-grid">
            {paginatedHotels.map((hotel) => (
              <article
                className="sb-hotel-tile"
                key={hotel.id}
                onClick={() => openHotel(hotel)}
              >
                <div
                  className="sb-hotel-tile-img"
                  style={{ backgroundImage: `url(${hotelImage(hotel)})` }}
                >
                  <span className="sb-hotel-tile-tag">{hotel.category}</span>
                </div>
                <div className="sb-hotel-tile-body">
                  <div className="sb-hotel-tile-top">
                    <h3>{hotel.name}</h3>
                    <span className="sb-hotel-tile-rating">
                      <i className="bi bi-star-fill" /> {hotel.rating}
                    </span>
                  </div>
                  <p className="sb-hotel-tile-loc">
                    {hotel.location || currentSearch.city}
                  </p>
                  <div className="sb-hotel-amenities">
                    {hotel.amenities.slice(0, 3).map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                  <div className="sb-hotel-tile-foot">
                    <div>
                      <small>per night</small>
                      <b>{money(hotel.price)}</b>
                    </div>
                    <button
                      className="sb-primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        openHotel(hotel);
                      }}
                    >
                      View hotel
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination Controls */}
          {!loading && !error && totalPages > 1 && (
            <div className="sb-pagination" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", marginTop: "24px" }}>
              <button
                className="sb-pagination-btn"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
                style={{ padding: "6px 12px", cursor: currentPage === 1 ? "not-allowed" : "pointer" }}
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  className={`sb-pagination-num ${currentPage === page ? "active" : ""}`}
                  onClick={() => setCurrentPage(page)}
                  style={{
                    padding: "6px 12px",
                    fontWeight: currentPage === page ? "bold" : "normal",
                    cursor: "pointer",
                  }}
                >
                  {page}
                </button>
              ))}
              <button
                className="sb-pagination-btn"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
                style={{ padding: "6px 12px", cursor: currentPage === totalPages ? "not-allowed" : "pointer" }}
              >
                Next
              </button>
            </div>
          )}
        </section>
      </main>

      <InternalLinkSection title={popularCities.title} description={popularCities.description}>
        <PopularLinks links={popularCities.links} ariaLabel={popularCities.title} />
      </InternalLinkSection>
    </div>
  );
}