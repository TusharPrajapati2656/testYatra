import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  money,
  dateLabel,
  defaultHotelSearch,
  hotelList,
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
  const navigate = useNavigate();
  const location = useLocation();
  const currentSearch = location.state || defaultHotelSearch;
  const [sort, setSort] = useState("recommended");
  const [maxPrice, setMaxPrice] = useState(9000);
  const [starFilters, setStarFilters] = useState([]);
  const [freeBreakfast, setFreeBreakfast] = useState(false);
  const popularCities = useInternalLinks(INTERNAL_LINK_SECTIONS.HOTEL_CITIES, { limit: 10 });

  // Browsing results means the guest is choosing a (new) hotel, so any
  // hotel left over from a previous booking attempt should not carry
  // through to the guest-details/review/payment/ticket pages.
  useEffect(() => {
    if (hotelBooking?.hotel) {
      setHotelBooking({ hotel: null, nights: 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nights = Math.max(
    1,
    Math.ceil(
      (new Date(currentSearch.checkOut) - new Date(currentSearch.checkIn)) /
        86400000,
    ),
  );

  const shown = useMemo(() => {
    let list = [...hotelList];

    list = list.filter((hotel) => hotel.price <= maxPrice);

    if (starFilters.length) {
      list = list.filter((hotel) => starFilters.includes(String(hotel.stars)));
    }

    if (freeBreakfast) {
      list = list.filter((hotel) => hotel.amenities.includes("Breakfast"));
    }

    if (sort === "price") {
      list.sort((a, b) => a.price - b.price);
    }

    if (sort === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [maxPrice, starFilters, freeBreakfast, sort]);
  const toggleStar = (star) =>
    setStarFilters((v) =>
      v.includes(star) ? v.filter((x) => x !== star) : [...v, star],
    );
  const openHotel = (hotel) => {
    setHotelSearch(currentSearch);
    navigate(`/hotels/${hotel.code}`);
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
          <div className="sb-hotel-grid">
            {shown.map((hotel) => (
              <article
                className="sb-hotel-tile"
                key={hotel.id}
                onClick={() => openHotel(hotel)}
              >
                <div
                  className="sb-hotel-tile-img"
                  style={{ backgroundImage: `url(${hotel.images[0]})` }}
                >
                  <span className="sb-hotel-tile-tag">{hotel.tag}</span>
                </div>
                <div className="sb-hotel-tile-body">
                  <div className="sb-hotel-tile-top">
                    <h3>{hotel.name}</h3>
                    <span className="sb-hotel-tile-rating">
                      <i className="bi bi-star-fill" /> {hotel.rating}
                    </span>
                  </div>
                  <p className="sb-hotel-tile-loc">
                    {hotel.area}, {hotel.city}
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
        </section>
      </main>

      <InternalLinkSection title={popularCities.title} description={popularCities.description}>
        <PopularLinks links={popularCities.links} ariaLabel={popularCities.title} />
      </InternalLinkSection>
    </div>
  );
}
