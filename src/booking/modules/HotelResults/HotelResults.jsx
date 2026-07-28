import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { money, defaultHotelSearch } from "../../shared/bookingData";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
import { SkeletonHotelCard } from "../../../components/common/Skelleton";
import Header from "../../../components/common/Header/Header";
import InternalLinkSection from "../../../components/common/InternalLinks/InternalLinkSection";
import PopularLinks from "../../../components/common/PopularLinks/PopularLinks";
import { useInternalLinks } from "../../../hooks/useInternalLinks";
import { INTERNAL_LINK_SECTIONS } from "../../../constants/internalLinkSections";
import HotelSearchBar from "../../../components/SearchBar/HotelSearchBar";
import HotelFareDrawer from "./HotelFareDrawer";
import "./HotelResults.css";

const SORT_OPTIONS = [
  ["recommended", "Recommended"],
  ["price", "Price: Low to High"],
  ["price_high", "Price: High to Low"],
  ["rating", "Guest Rating"],
];

// Custom sort dropdown — outside-click to close, animated open/close.
function SortDropdown({ sort, setSort }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const activeLabel = SORT_OPTIONS.find(([id]) => id === sort)?.[1] || "Recommended";

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleSelect = (id) => {
    setSort(id);
    setIsOpen(false);
  };

  return (
    <div className="hsb-sort-container" ref={dropdownRef}>
      <span className="hsb-sort-label">Sort by:</span>
      <div className="hsb-sort-dropdown">
        <button
          type="button"
          className={`hsb-sort-trigger ${isOpen ? "hsb-sort-trigger-open" : ""}`}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        >
          <span>{activeLabel}</span>
          <i className={`bi bi-chevron-down hsb-sort-chevron ${isOpen ? "sb-chevron-rotated" : ""}`} />
        </button>

        {isOpen && (
          <ul className="hsb-sort-menu" role="listbox">
            {SORT_OPTIONS.map(([id, label]) => {
              const isActive = sort === id;
              return (
                <li key={id} role="option" aria-selected={isActive}>
                  <button
                    type="button"
                    className={`hsb-sort-option ${isActive ? "active" : ""}`}
                    onClick={() => handleSelect(id)}
                  >
                    <span>{label}</span>
                    {isActive && <i className="bi bi-check2 hsb-sort-check" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

// Lazy-loading hotel photo with a shimmer placeholder while it loads, and a
// plain icon (not a fabricated stock photo) when the hotel has no real image
// or it fails to load.
function LazyHotelImage({ src, alt }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const showImage = !!src && !error;

  return (
    <div className={`sb-lazy-img-wrapper ${loaded ? "is-loaded" : "is-loading"}`}>
      {showImage ? (
        <>
          {!loaded && <div className="sb-lazy-img-shimmer" />}
          <img
            src={src}
            alt={alt || "Hotel"}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setError(true)}
            className="sb-lazy-img"
          />
        </>
      ) : (
        <div className="sb-lazy-img-fallback">
          <i className="bi bi-building" />
        </div>
      )}
    </div>
  );
}

// Real backend Hotel -> display shape. Only fields the API actually returns
// (types/hotel.ts on the backend) — nothing invented for missing data.
function normalizeHotel(raw) {
  const rating = Number(raw.rating) || 0;
  let ratingLabel = "";
  if (rating >= 4.5) ratingLabel = "Exceptional";
  else if (rating >= 4.0) ratingLabel = "Very Good";
  else if (rating >= 3.5) ratingLabel = "Good";
  else if (rating > 0) ratingLabel = "Fair";

  const starMatch = /^(\d)/.exec(raw.category || "");

  return {
    id: raw.id,
    name: raw.name || "Hotel",
    location: raw.location || "",
    rating,
    ratingLabel,
    starRating: starMatch ? Number(starMatch[1]) : 0,
    category: raw.category || "",
    price: Number(raw.price) || 0,
    imageUrl: raw.imageUrl || "",
    mealType: raw.mealType || "",
    isRefundable: !!raw.isRefundable,
    reviewCount: Number(raw.reviewCount) || 0,
    // Not used by the card itself, but this is the only place real room/rate
    // data (bookingCode, per-room price/tax/mealType) exists — the detail
    // page has nothing else to fetch it from, so it has to ride along.
    bookingCode: raw.bookingCode || "",
    rooms: Array.isArray(raw.rooms) ? raw.rooms : [],
  };
}

export default function HotelResults({ setHotelSearch, hotelBooking, setHotelBooking }) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentSearch = location.state || defaultHotelSearch;
  const { user } = useAuth();

  const [sort, setSort] = useState("recommended");
  const [apiHotels, setApiHotels] = useState([]);
  const [searchStatus, setSearchStatus] = useState("loading"); // loading | success | error
  const [searchNotice, setSearchNotice] = useState(null);

  // Filters — every one backed by a real field on the Hotel object.
  const [searchQuery, setSearchQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState(50000);
  const [minRating, setMinRating] = useState(0);
  const [starFilters, setStarFilters] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [breakfastOnly, setBreakfastOnly] = useState(false);
  const [refundableOnly, setRefundableOnly] = useState(false);

  const [visibleCount, setVisibleCount] = useState(6);
  const [loadingMore, setLoadingMore] = useState(false);
  const [wishlist, setWishlist] = useState(new Set());
  // hotelId -> real photo URL from GET /hotels/details (or null once
  // confirmed unavailable) — filled in for whichever cards are currently
  // visible, since the search response only returns an image when a
  // previous details lookup already cached one.
  const [imageCache, setImageCache] = useState({});
  const sentinelRef = useRef(null);

  // "View Fare" popup — the hotel currently showing its room-options
  // drawer, plus the same PreBook selection state HotelDetail's Rooms &
  // Rates tab uses (the room list is already on the Hotel object from
  // /hotels/search, so opening this needs no extra network call).
  const [fareHotel, setFareHotel] = useState(null);
  const [selectingRoomCode, setSelectingRoomCode] = useState(null);
  const [selectError, setSelectError] = useState(null);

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
    Math.ceil((new Date(currentSearch.checkOut) - new Date(currentSearch.checkIn)) / 86400000) || 1,
  );

  const resetFilters = () => {
    setSearchQuery("");
    setMaxPrice(50000);
    setMinRating(0);
    setStarFilters([]);
    setSelectedLocations([]);
    setBreakfastOnly(false);
    setRefundableOnly(false);
  };

  const toggleArrayFilter = (setter, item) => {
    setter((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  // Live search only — no bundled demo hotels, and no silent fallback to
  // mock data if the real search comes back empty or errors.
  useEffect(() => {
    if (!currentSearch.checkIn || !currentSearch.checkOut) {
      setApiHotels([]);
      setSearchStatus("error");
      setSearchNotice({ type: "error", message: "Choose a city and dates to search hotels." });
      return;
    }

    let cancelled = false;
    setSearchStatus("loading");
    setSearchNotice(null);
    setVisibleCount(6);

    const runSearch = async () => {
      let cityId = currentSearch.cityId;
      let cityName = currentSearch.cityName || currentSearch.city;

      // Resolve a missing cityId by exact city-name match — a safety net for
      // any caller that only passed a city name (real backend lookup, not a
      // guess).
      if (!cityId && cityName) {
        const { data } = await api.get("/hotels/cities", { params: { query: cityName } });
        const match = (data?.cities || []).find(
          (c) => c.city_name.toLowerCase() === cityName.toLowerCase(),
        );
        if (!match) throw new Error("Unable to resolve city.");
        cityId = String(match.city_id);
        cityName = match.city_name;
      }

      if (!cityId) throw new Error("Choose a city to search hotels.");

      const roomsJson = JSON.stringify(
        Array.from({ length: currentSearch.rooms || 1 }, () => ({
          adults: currentSearch.adults || 2,
          children: currentSearch.children || 0,
          childrenAges: [],
        })),
      );

      const { data } = await api.get("/hotels/search", {
        params: {
          cityId,
          cityName,
          checkIn: currentSearch.checkIn,
          checkOut: currentSearch.checkOut,
          rooms: currentSearch.rooms || 1,
          nights,
          roomsJson,
        },
      });

      return Array.isArray(data.hotels) ? data.hotels.map(normalizeHotel) : [];
    };

    runSearch()
      .then((list) => {
        if (cancelled) return;
        setApiHotels(list);
        setSearchStatus("success");
        if (!list.length) {
          setSearchNotice({ type: "empty", message: "No hotels found for this city and dates." });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setApiHotels([]);
        setSearchStatus("error");
        if (err.response?.status === 401) {
          setSearchNotice({ type: "auth", message: "Sign in (top right) to search hotels." });
        } else {
          setSearchNotice({
            type: "error",
            message: err.response?.data?.error || err.message || "Couldn't load hotels right now. Please try again.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    currentSearch.cityId,
    currentSearch.cityName,
    currentSearch.city,
    currentSearch.checkIn,
    currentSearch.checkOut,
    currentSearch.rooms,
    currentSearch.adults,
    currentSearch.children,
    nights,
    user?.id,
  ]);

  const handleSearchSubmit = (newSearchData) => {
    navigate(location.pathname, { state: newSearchData, replace: true });
  };

  const shown = useMemo(() => {
    let list = [...apiHotels];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (h) => h.name.toLowerCase().includes(q) || h.location.toLowerCase().includes(q),
      );
    }

    list = list.filter((h) => h.price <= maxPrice);

    if (minRating > 0) {
      list = list.filter((h) => h.rating >= minRating);
    }

    if (starFilters.length) {
      list = list.filter((h) => starFilters.some((star) => h.category?.startsWith(star)));
    }

    if (selectedLocations.length) {
      list = list.filter((h) =>
        selectedLocations.some((loc) => {
          const l = loc.toLowerCase();
          const hLoc = h.location.toLowerCase();
          if (hLoc.includes(l)) return true;
          if (l.includes("airport")) return hLoc.includes("airport") || hLoc.includes("aerocity");
          if (l.includes("center")) return hLoc.includes("center") || hLoc.includes("central") || hLoc.includes("downtown");
          if (l.includes("beach")) return hLoc.includes("beach") || hLoc.includes("marine") || hLoc.includes("coastal");
          if (l.includes("business")) return hLoc.includes("business") || hLoc.includes("financial");
          if (l.includes("suburb")) return hLoc.includes("suburb");
          return false;
        }),
      );
    }

    if (breakfastOnly) {
      list = list.filter((h) => /breakfast/i.test(h.mealType));
    }

    if (refundableOnly) {
      list = list.filter((h) => h.isRefundable);
    }

    if (sort === "price") list.sort((a, b) => a.price - b.price);
    else if (sort === "price_high") list.sort((a, b) => b.price - a.price);
    else if (sort === "rating") list.sort((a, b) => b.rating - a.rating);

    return list;
  }, [
    apiHotels,
    searchQuery,
    maxPrice,
    minRating,
    starFilters,
    selectedLocations,
    breakfastOnly,
    refundableOnly,
    sort,
  ]);

  const visibleHotels = useMemo(() => shown.slice(0, visibleCount), [shown, visibleCount]);

  // Real hotel photos: the search response only includes an image when a
  // prior GET /hotels/details call already cached one for that hotel. For
  // whichever cards are actually on screen, fetch their real detail images
  // now (small worker pool, same pattern as the flight fare prefetch) —
  // this also warms the backend's 15-day cache for future searches.
  useEffect(() => {
    const queue = visibleHotels.filter(
      (h) => !h.imageUrl && imageCache[h.id] === undefined,
    );
    if (!queue.length) return;

    let cancelled = false;
    const CONCURRENCY = 4;

    const worker = async () => {
      while (!cancelled) {
        const hotel = queue.shift();
        if (!hotel) return;
        try {
          const { data } = await api.get("/hotels/details", {
            params: { hotelCode: hotel.id },
          });
          if (cancelled) return;
          const url = Array.isArray(data?.images) ? data.images[0] || null : null;
          setImageCache((prev) => (prev[hotel.id] !== undefined ? prev : { ...prev, [hotel.id]: url }));
        } catch {
          if (!cancelled) {
            setImageCache((prev) => (prev[hotel.id] !== undefined ? prev : { ...prev, [hotel.id]: null }));
          }
        }
      }
    };

    Array.from({ length: CONCURRENCY }).forEach(() => worker());

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- imageCache intentionally read once per visible-set change, not on every cache update
  }, [visibleHotels]);

  const handleObserver = useCallback(
    (entries) => {
      const target = entries[0];
      if (target.isIntersecting && visibleCount < shown.length && !loadingMore) {
        setLoadingMore(true);
        setTimeout(() => {
          setVisibleCount((prev) => Math.min(prev + 4, shown.length));
          setLoadingMore(false);
        }, 400);
      }
    },
    [visibleCount, shown.length, loadingMore],
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: "200px",
      threshold: 0.1,
    });
    if (sentinelRef.current) observer.observe(sentinelRef.current);
    return () => {
      if (sentinelRef.current) observer.unobserve(sentinelRef.current);
    };
  }, [handleObserver]);

  const toggleWishlist = (e, id) => {
    e.stopPropagation();
    setWishlist((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openHotel = (hotel) => {
    setHotelSearch?.(currentSearch);
    // The real Hotel object (incl. rooms[]/rates) only exists in this
    // search response — /hotels/details has no room/rate data — so it has
    // to ride along via router state for the detail page to use.
    const effectiveHotel = { ...hotel, imageUrl: hotel.imageUrl || imageCache[hotel.id] || "" };
    navigate(`/hotels/${hotel.id}`, { state: { hotel: effectiveHotel, search: currentSearch } });
  };

  // Same PreBook -> guest-details flow as HotelDetail's Rooms & Rates tab —
  // picking a room from the "View Fare" popup skips the full detail page
  // entirely, mirroring how flights' FareDrawer books straight from Results.
  const selectRoom = async (room) => {
    if (!fareHotel) return;
    setSelectingRoomCode(room.bookingCode);
    setSelectError(null);
    try {
      const { data: prebook } = await api.post("/hotels/prebook", {
        bookingCode: room.bookingCode,
      });
      const effectiveHotel = {
        ...fareHotel,
        imageUrl: fareHotel.imageUrl || imageCache[fareHotel.id] || "",
      };
      setHotelSearch?.(currentSearch);
      setHotelBooking({ hotel: effectiveHotel, room, prebook, nights });
      navigate("/hotel-guest-details");
    } catch (err) {
      setSelectError(
        err.response?.data?.error || "This room is no longer available. Please pick another.",
      );
    } finally {
      setSelectingRoomCode(null);
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const isLoading = searchStatus === "loading";
  const toggleStar = (star) => toggleArrayFilter(setStarFilters, star);

  const filterContent = (
    <>
      <div className="hsb-filter-head">
        <h3>Filters</h3>
        <button type="button" onClick={resetFilters}>
          Clear all
        </button>
      </div>

      <section className="hsb-filter-group">
        <h4>Search Hotel</h4>
        <div className="hsb-filter-search-box">
          <i className="bi bi-search" />
          <input
            type="text"
            placeholder="Hotel name or area..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </section>

      <section className="hsb-filter-group">
        <h4>Price per Night</h4>
        <input
          className="sb-range"
          type="range"
          min="1000"
          max="50000"
          step="500"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
        />
        <div className="sb-price-range">
          <span>{money(1000)}</span>
          <b>Up to {money(maxPrice)}</b>
        </div>
      </section>

      <section className="hsb-filter-group">
        <h4>Guest Rating</h4>
        {[
          { label: "4.5 & Above (Exceptional)", value: 4.5 },
          { label: "4.0 & Above (Very Good)", value: 4.0 },
          { label: "3.5 & Above (Good)", value: 3.5 },
          { label: "All Ratings", value: 0 },
        ].map((r) => (
          <label key={r.value} className="sb-radio-label">
            <input
              type="radio"
              name="userRating"
              checked={minRating === r.value}
              onChange={() => setMinRating(r.value)}
            />
            <span>{r.label}</span>
          </label>
        ))}
      </section>

      <section className="hsb-filter-group">
        <h4>Star Category</h4>
        {["5", "4", "3"].map((star) => (
          <label key={star} className="sb-checkbox-label">
            <input type="checkbox" checked={starFilters.includes(star)} onChange={() => toggleStar(star)} />
            <span>{star} star hotels</span>
          </label>
        ))}
      </section>

      <section className="hsb-filter-group">
        <h4>Top Locations</h4>
        {["City Center", "Airport Zone", "Beachfront", "Business District", "Suburbs"].map((loc) => (
          <label key={loc} className="sb-checkbox-label">
            <input
              type="checkbox"
              checked={selectedLocations.includes(loc)}
              onChange={() => toggleArrayFilter(setSelectedLocations, loc)}
            />
            <span>{loc}</span>
          </label>
        ))}
      </section>

      <section className="hsb-filter-group">
        <h4>Property Features</h4>
        <label className="sb-checkbox-label">
          <input
            type="checkbox"
            checked={breakfastOnly}
            onChange={(e) => setBreakfastOnly(e.target.checked)}
          />
          <span>Breakfast included</span>
        </label>
        <label className="sb-checkbox-label">
          <input
            type="checkbox"
            checked={refundableOnly}
            onChange={(e) => setRefundableOnly(e.target.checked)}
          />
          <span>Free cancellation</span>
        </label>
      </section>

      <div className="hsb-filter-back-top-wrap">
        <button type="button" className="sb-btn-back-to-top" onClick={scrollToTop}>
          <i className="bi bi-arrow-up-circle-fill" /> Back to Top
        </button>
      </div>
    </>
  );

  return (
    <div className="sb-app-bg sb-hotel-bg">
      <div className="sb-hotel-bg-overlay" />
      <Header />

      <div className="sb-search-header-wrap">
        <HotelSearchBar initialSearch={currentSearch} onSearch={handleSearchSubmit} compact />
      </div>

      <main className="sb-results-layout">
        <aside className="hsb-filters">{filterContent}</aside>

        <section className="sb-flight-results">
          <div className="sb-result-head">
            <div>
              <h2>
                {isLoading
                  ? `Searching stays in ${currentSearch.cityName || currentSearch.city}…`
                  : `${shown.length} stays for ${nights} night${nights > 1 ? "s" : ""} in ${currentSearch.cityName || currentSearch.city}`}
              </h2>
              <p>Prices include hotel taxes and service fees</p>
            </div>
            <SortDropdown sort={sort} setSort={setSort} />
          </div>

          {isLoading ? (
            <div className="sb-skeleton-container">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonHotelCard key={i} />
              ))}
            </div>
          ) : shown.length === 0 ? (
            <div className="sb-empty">
              <i className={`bi ${searchNotice?.type === "auth" ? "bi-shield-lock" : "bi-search"}`} />
              <h3>{searchNotice?.type === "auth" ? "Sign in to search hotels" : "No hotels found"}</h3>
              <p>{searchNotice?.message || "Try a different city, dates, or clearing filters."}</p>
              {searchNotice?.type !== "auth" && searchNotice?.type !== "error" && apiHotels.length > 0 && (
                <button className="sb-primary" onClick={resetFilters}>
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="sb-hotel-cards-list">
              {visibleHotels.map((hotel) => (
                <article className="sb-hotel-card-item" key={hotel.id} onClick={() => openHotel(hotel)}>
                  <div className="sb-hotel-card-media">
                    <LazyHotelImage
                      src={hotel.imageUrl || imageCache[hotel.id] || ""}
                      alt={hotel.name}
                    />
                    <button
                      type="button"
                      className={`sb-hotel-wishlist-btn ${wishlist.has(hotel.id) ? "active" : ""}`}
                      onClick={(e) => toggleWishlist(e, hotel.id)}
                      aria-label="Wishlist hotel"
                    >
                      <i className={`bi ${wishlist.has(hotel.id) ? "bi-heart-fill" : "bi-heart"}`} />
                    </button>
                  </div>

                  <div className="sb-hotel-card-main">
                    <div className="sb-hotel-card-header">
                      <div>
                        <div className="sb-hotel-title-row">
                          <h3>{hotel.name}</h3>
                          {hotel.starRating > 0 && (
                            <span className="sb-hotel-stars">
                              {Array.from({ length: hotel.starRating }).map((_, idx) => (
                                <i key={idx} className="bi bi-star-fill" />
                              ))}
                            </span>
                          )}
                        </div>
                        <p className="sb-hotel-location">
                          <i className="bi bi-geo-alt-fill" /> {hotel.location || currentSearch.cityName || currentSearch.city}
                        </p>
                      </div>

                      {hotel.rating > 0 && (
                        <div className="sb-hotel-rating-box">
                          <div className="sb-hotel-rating-score">{hotel.rating.toFixed(1)}</div>
                          <div className="sb-hotel-rating-text">
                            <b>{hotel.ratingLabel}</b>
                            {hotel.reviewCount > 0 && <small>{hotel.reviewCount} reviews</small>}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="sb-hotel-card-tags">
                      {hotel.category && <span className="sb-hotel-tag-pill">{hotel.category}</span>}
                      {hotel.mealType && <span className="sb-hotel-tag-pill">{hotel.mealType}</span>}
                      {hotel.isRefundable && (
                        <span className="sb-hotel-tag-pill">
                          <i className="bi bi-check-circle-fill" /> Free Cancellation
                        </span>
                      )}
                    </div>

                    <div className="sb-hotel-card-footer">
                      <span />
                      <div className="sb-hotel-price-cta">
                        <div className="sb-hotel-price-block">
                          <div className="sb-hotel-current-price">
                            <b>{money(hotel.price)}</b>
                            <small>/ night</small>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="sb-btn-view-hotel"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectError(null);
                            setFareHotel(hotel);
                          }}
                        >
                          View Fare <i className="bi bi-chevron-right" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}

              <div ref={sentinelRef} className="sb-infinite-sentinel">
                {loadingMore && (
                  <div className="sb-infinite-loading">
                    <SkeletonHotelCard />
                    <p className="sb-infinite-text">
                      <i className="bi bi-arrow-repeat sb-spin" /> Loading more stays...
                    </p>
                  </div>
                )}
              </div>

              {!loadingMore && visibleCount < shown.length && (
                <div className="sb-load-more-wrap">
                  <button
                    type="button"
                    className="sb-btn-load-more"
                    onClick={() => setVisibleCount((prev) => Math.min(prev + 4, shown.length))}
                  >
                    Load More Stays ({shown.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <InternalLinkSection title={popularCities.title} description={popularCities.description}>
        <PopularLinks links={popularCities.links} ariaLabel={popularCities.title} />
      </InternalLinkSection>

      <HotelFareDrawer
        hotel={fareHotel}
        nights={nights}
        onClose={() => {
          setFareHotel(null);
          setSelectError(null);
        }}
        onSelectRoom={selectRoom}
        selectingRoomCode={selectingRoomCode}
        selectError={selectError}
        onViewFullDetails={() => {
          const hotel = fareHotel;
          setFareHotel(null);
          openHotel(hotel);
        }}
      />
    </div>
  );
}
