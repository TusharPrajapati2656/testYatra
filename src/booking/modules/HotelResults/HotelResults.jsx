import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../../services/api";
import { money, defaultHotelSearch, hotelList } from "../../shared/bookingData";
import { hotelOptions } from "../../../data/hotelData";
import Header from "../../../components/common/Header/Header";
import InternalLinkSection from "../../../components/common/InternalLinks/InternalLinkSection";
import PopularLinks from "../../../components/common/PopularLinks/PopularLinks";
import { useInternalLinks } from "../../../hooks/useInternalLinks";
import { INTERNAL_LINK_SECTIONS } from "../../../constants/internalLinkSections";
import { SkeletonHotelCard } from "../../../components/common/Skelleton";
import "./HotelResults.css";
import CompactHotelSearchBar from "./CompactHotelSearchBar";

// Static options for dropdown sorting
const SORT_OPTIONS = [
  ["recommended", "Recommended"],
  ["price", "Price: Low to High"],
  ["price_high", "Price: High to Low"],
  ["rating", "Guest Rating"],
];

// Custom Sort Dropdown Component with Outside Click & Animations
function SortDropdown({ sort, setSort }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Retrieve current active label
  const activeLabel =
    SORT_OPTIONS.find(([id]) => id === sort)?.[1] || "Recommended";

  // Handle click outside to close the dropdown menu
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
        {/* Toggle Button */}
        <button
          type="button"
          className={`hsb-sort-trigger ${isOpen ? "hsb-sort-trigger-open" : ""}`}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        >
          <span>{activeLabel}</span>
          <i
            className={`bi bi-chevron-down hsb-sort-chevron ${
              isOpen ? "sb-chevron-rotated" : ""
            }`}
          />
        </button>

        {/* Animated Dropdown Menu */}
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

// Lazy loading image component with shimmer placeholder
function LazyHotelImage({ src, alt }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const fallbackSrc =
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80";

  return (
    <div
      className={`sb-lazy-img-wrapper ${loaded ? "is-loaded" : "is-loading"}`}
    >
      {!loaded && <div className="sb-lazy-img-shimmer" />}
      <img
        src={error ? fallbackSrc : src || fallbackSrc}
        alt={alt || "Hotel"}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setError(true);
          setLoaded(true);
        }}
        className="sb-lazy-img"
      />
    </div>
  );
}

// Normalize hotel object from API or static mock data sources
function normalizeHotel(raw, searchCity = "Mumbai") {
  const price =
    Number(raw.price) ||
    Number(raw.pricePerNight?.amount) ||
    Number(raw.rooms?.[0]?.price) ||
    5499;

  const originalPrice =
    Number(raw.originalPrice) ||
    Number(raw.originalPricePerNight?.amount) ||
    Math.round(price * 1.22);

  const discountPercent =
    originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 18;

  const rating = Number(raw.rating) || 4.2;

  let ratingLabel = raw.ratingLabel;
  if (!ratingLabel) {
    if (rating >= 4.5) ratingLabel = "Exceptional";
    else if (rating >= 4.0) ratingLabel = "Very Good";
    else if (rating >= 3.5) ratingLabel = "Good";
    else ratingLabel = "Average";
  }

  const starRating =
    Number(raw.stars) || Number(raw.starRating) || (rating >= 4.5 ? 5 : 4);

  // Deterministic seed helper based on ID or name
  const seedStr = String(raw.id || raw.code || raw.name || "hotel");
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed << 5) - seed + seedStr.charCodeAt(i);
    seed |= 0;
  }
  const getSeedIdx = (max) => Math.abs(seed) % max;

  // Map amenities to canonical filter labels
  const canonicalAmenitiesMap = {
    wifi: "Free Wi-Fi",
    "free wi-fi": "Free Wi-Fi",
    "free wifi": "Free Wi-Fi",
    breakfast: "Breakfast Included",
    "breakfast included": "Breakfast Included",
    pool: "Swimming Pool",
    "swimming pool": "Swimming Pool",
    gym: "Gym / Fitness Center",
    fitness: "Gym / Fitness Center",
    spa: "Spa & Wellness",
    restaurant: "Restaurant",
    ac: "Air Conditioning",
  };

  let rawAmenitiesList = (raw.amenities || []).filter(Boolean).map((a) => {
    if (typeof a === "string") return a;
    if (typeof a === "object") {
      return a.label || a.name || "Amenity";
    }
    return "Amenity";
  });

  const mappedAmenities = new Set();
  rawAmenitiesList.forEach((item) => {
    const lower = item.toLowerCase();
    let matched = false;
    for (const [key, val] of Object.entries(canonicalAmenitiesMap)) {
      if (lower.includes(key)) {
        mappedAmenities.add(val);
        matched = true;
      }
    }
    if (!matched) {
      mappedAmenities.add(item);
    }
  });

  // Ensure core amenities exist
  mappedAmenities.add("Free Wi-Fi");
  mappedAmenities.add("Breakfast Included");
  if (getSeedIdx(2) === 0) mappedAmenities.add("Swimming Pool");
  if (getSeedIdx(3) === 0) mappedAmenities.add("Gym / Fitness Center");

  const defaultViews = ["City View", "Sea View", "Pool View", "Garden View"];
  const roomViews =
    Array.isArray(raw.roomViews) && raw.roomViews.length > 0
      ? raw.roomViews
      : [
          defaultViews[getSeedIdx(defaultViews.length)],
          defaultViews[
            (getSeedIdx(defaultViews.length) + 1) % defaultViews.length
          ],
        ];

  const defaultRoomAmenities = [
    "King Bed",
    "Balcony",
    "Jacuzzi",
    "Bathtub",
    "Mini Bar",
  ];
  const roomAmenities =
    Array.isArray(raw.roomAmenities) && raw.roomAmenities.length > 0
      ? raw.roomAmenities
      : [
          defaultRoomAmenities[getSeedIdx(defaultRoomAmenities.length)],
          defaultRoomAmenities[
            (getSeedIdx(defaultRoomAmenities.length) + 1) %
              defaultRoomAmenities.length
          ],
        ];

  const chainsList = [
    "Taj Hotels",
    "Marriott",
    "Hyatt",
    "Radisson",
    "Lemon Tree",
    "Independent / Boutique",
  ];
  const chain = raw.chain || chainsList[getSeedIdx(chainsList.length)];

  const dealsList = [
    "Free Breakfast Deal",
    "Member Discount 15%",
    "Pay @ Hotel Available",
    "Zero Cancellation Fee",
  ];

  const deals = Array.isArray(raw?.deals)
    ? raw.deals.filter(Boolean)
    : [dealsList[getSeedIdx(dealsList.length)]];

  const flexOptions = ["24-Hour Check-In", "Early Check-In", "Late Check-Out"];
  const flexCheckIn = Array.isArray(raw.flexCheckIn)
    ? raw.flexCheckIn
    : [flexOptions[getSeedIdx(flexOptions.length)]];

  const rawTags = Array.isArray(raw?.tags)
    ? raw.tags.filter(Boolean)
    : raw?.tag
      ? [raw.tag]
      : [];
  const tags =
    rawTags.length > 0
      ? rawTags
      : ["Free Cancellation", "MakeMyTrip Preferred"];

  const imageUrl =
    raw.imageUrl ||
    raw.image ||
    (Array.isArray(raw.images) && raw.images[0]) ||
    `https://images.unsplash.com/photo-${
      [1566073771259, 1564501049412, 1542314831, 1551882547, 1578683010236][
        getSeedIdx(5)
      ]
    }?auto=format&fit=crop&w=1200&q=80`;

  const locationsList = [
    "Airport Zone",
    "City Center",
    "Beachfront / Marine Drive",
    "Business District",
    "Suburbs",
  ];
  const locCategory = locationsList[getSeedIdx(locationsList.length)];

  let location = raw.location || raw.address || raw.area;
  if (!location) {
    location = `${locCategory}, ${searchCity}`;
  } else if (!location.toLowerCase().includes(searchCity.toLowerCase())) {
    location = `${location}, ${searchCity}`;
  }

  return {
    id: raw.id || raw.code || `htl-${Math.random().toString(36).substr(2, 9)}`,
    name: raw.name || "Luxury Stay Hotel",
    location,
    rating,
    ratingLabel,
    starRating,
    price,
    originalPrice,
    discountPercent,
    amenities: Array.from(mappedAmenities),
    roomViews,
    roomAmenities,
    chain,
    deals,
    flexCheckIn,
    tags,
    imageUrl,
    photoCount: raw.photoCount || getSeedIdx(30) + 15,
    reviewCount: raw.reviewCount || getSeedIdx(1500) + 200,
    raw,
  };
}

export default function HotelResults({
  setHotelSearch,
  hotelBooking,
  setHotelBooking,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const rawSearch = location.state || defaultHotelSearch;
  const currentSearch = useMemo(
    () => ({
      ...rawSearch,
      city: rawSearch.destination || rawSearch.city || "Mumbai",
      checkIn: rawSearch.checkInDate || rawSearch.checkIn || "2026-06-01",
      checkOut: rawSearch.checkOutDate || rawSearch.checkOut || "2026-06-03",
      adults: rawSearch.guests || rawSearch.adults || 2,
      rooms: rawSearch.rooms || 1,
    }),
    [rawSearch],
  );

  // Core & Sorting States
  const [sort, setSort] = useState("recommended");
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState("");
  const [wishlist, setWishlist] = useState(new Set());

  // Comprehensive Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState(50000);
  const [minRating, setMinRating] = useState(0); // 0, 3.5, 4.0, 4.5
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedViews, setSelectedViews] = useState([]);
  const [selectedRoomAmenities, setSelectedRoomAmenities] = useState([]);
  const [selectedChains, setSelectedChains] = useState([]);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedDeals, setSelectedDeals] = useState([]);
  const [selectedFlex, setSelectedFlex] = useState([]);

  // Infinite Scroll state
  const [visibleCount, setVisibleCount] = useState(5);
  const [loadingMore, setLoadingMore] = useState(false);
  const sentinelRef = useRef(null);

  const popularCities = useInternalLinks(INTERNAL_LINK_SECTIONS.HOTEL_CITIES, {
    limit: 10,
  });

  useEffect(() => {
    if (hotelBooking?.hotel) {
      setHotelBooking({ hotel: null, nights: 1 });
    }
  }, []);

  // Reset all filters
  const resetFilters = () => {
    setSearchQuery("");
    setMaxPrice(50000);
    setMinRating(0);
    setSelectedLocations([]);
    setSelectedViews([]);
    setSelectedRoomAmenities([]);
    setSelectedChains([]);
    setSelectedAmenities([]);
    setSelectedDeals([]);
    setSelectedFlex([]);
  };

  // Helper toggle function for checkbox array filters
  const toggleArrayFilter = (setter, item) => {
    setter((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item],
    );
  };

  // Fetch / load hotels
  useEffect(() => {
    let isSubscribed = true;

    const loadHotels = async () => {
      setLoading(true);
      setIsFetching(true);
      setError("");

      let search = { ...currentSearch };
      let fetchedHotels = [];

      try {
        if (!search.cityId) {
          const { data } = await api.get("/api/hotels/cities", {
            params: { query: search.city },
          });

          const match =
            (data?.cities || []).find(
              (city) =>
                city.city_name.toLowerCase() === search.city.toLowerCase(),
            ) || data?.cities?.[0];

          if (!match) {
            throw new Error("Unable to resolve city.");
          }

          search = {
            ...search,
            cityId: String(match.city_id),
            city: match.city_name,
          };
        }

        if (search.cityId) {
          const searchNights = Math.max(
            1,
            Math.ceil(
              (new Date(search.checkOut) - new Date(search.checkIn)) / 86400000,
            ) || 1,
          );

          const { data } = await api.get("/api/hotels/search", {
            params: {
              cityId: search.cityId,
              cityName: search.city,
              checkIn: search.checkIn,
              checkOut: search.checkOut,
              rooms: search.rooms,
              nights: searchNights,
              roomsJson: JSON.stringify([
                {
                  adults: Number(search.adults) || 2,
                  children: 0,
                  childAges: [],
                },
              ]),
            },
          });

          if (Array.isArray(data?.hotels) && data.hotels.length > 0) {
            fetchedHotels = data.hotels.map((h) =>
              normalizeHotel(h, search.city),
            );
          }
        }
      } catch (err) {
        console.warn(
          "Hotel API call encountered an issue, loading fallback stays:",
          err,
        );
      }

      if (fetchedHotels.length === 0) {
        try {
          const cityLower = (search.city || "Mumbai").toLowerCase();
          const combinedStatic = [
            ...hotelList.map((h) => ({
              ...h,
              location: h.address || h.area || `${h.city}, India`,
            })),
            ...hotelOptions.map((h) => ({
              ...h,
              city: search.city,
              price: h.pricePerNight?.amount,
            })),
          ];

          const cityMatches = combinedStatic.filter(
            (h) =>
              (h.city || "").toLowerCase().includes(cityLower) ||
              (h.location || "").toLowerCase().includes(cityLower),
          );

          const listToUse =
            cityMatches.length >= 3 ? cityMatches : combinedStatic;
          fetchedHotels = listToUse
            .filter(Boolean)
            .map((h) => {
              try {
                return normalizeHotel(h, search.city);
              } catch (err) {
                console.error("Invalid hotel object:", h, err);
                return null;
              }
            })
            .filter(Boolean);
        } catch (fallbackErr) {
          console.error("Failed to build fallback hotel list:", fallbackErr);
          fetchedHotels = [];
        }
      }

      if (isSubscribed) {
        setHotels(fetchedHotels);
        setHotelSearch?.(search);
        if (fetchedHotels.length === 0) {
          setError(
            "We couldn't find any stays for this search. Please try again.",
          );
        }
      }
    };

    loadHotels().finally(() => {
      if (isSubscribed) {
        setLoading(false);
        setIsFetching(false);
      }
    });

    return () => {
      isSubscribed = false;
    };
  }, [
    currentSearch.city,
    currentSearch.checkIn,
    currentSearch.checkOut,
    currentSearch.rooms,
    currentSearch.adults,
  ]);

  const nights = Math.max(
    1,
    Math.ceil(
      (new Date(currentSearch.checkOut) - new Date(currentSearch.checkIn)) /
        86400000,
    ) || 1,
  );

  const handleSearchSubmit = (newSearchData) => {
    navigate(location.pathname, {
      state: {
        ...newSearchData,
        city: newSearchData.destination,
        checkIn: newSearchData.checkInDate,
        checkOut: newSearchData.checkOutDate,
        adults: newSearchData.guests,
      },
      replace: true,
    });
  };

  // Comprehensive Multi-field Filtering & Sorting Logic
  const shown = useMemo(() => {
    let list = [...hotels];

    // Top Searchbox
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (hotel) =>
          hotel.name.toLowerCase().includes(q) ||
          hotel.location.toLowerCase().includes(q),
      );
    }

    // 1. Price Filter
    list = list.filter((hotel) => hotel.price <= maxPrice);

    // 2. User Rating Filter
    if (minRating > 0) {
      list = list.filter((hotel) => hotel.rating >= minRating);
    }

    // 3. Top Locations Filter
    if (selectedLocations.length > 0) {
      list = list.filter((hotel) =>
        selectedLocations.some((loc) => {
          const l = loc.toLowerCase();
          const hLoc = (hotel.location || "").toLowerCase();
          if (hLoc.includes(l)) return true;
          if (
            l.includes("airport") &&
            (hLoc.includes("airport") || hLoc.includes("aerocity"))
          )
            return true;
          if (
            l.includes("center") &&
            (hLoc.includes("center") ||
              hLoc.includes("connaught") ||
              hLoc.includes("downtown") ||
              hLoc.includes("central"))
          )
            return true;
          if (
            l.includes("beach") &&
            (hLoc.includes("beach") ||
              hLoc.includes("marine") ||
              hLoc.includes("coastal") ||
              hLoc.includes("colaba"))
          )
            return true;
          if (
            l.includes("business") &&
            (hLoc.includes("business") ||
              hLoc.includes("bkc") ||
              hLoc.includes("financial") ||
              hLoc.includes("gurgaon"))
          )
            return true;
          if (
            l.includes("suburb") &&
            (hLoc.includes("suburb") ||
              hLoc.includes("bandra") ||
              hLoc.includes("andheri") ||
              hLoc.includes("sector"))
          )
            return true;
          return false;
        }),
      );
    }

    // 4. Room Views
    if (selectedViews.length > 0) {
      list = list.filter((hotel) =>
        selectedViews.some((sv) =>
          (hotel.roomViews || []).some(
            (v) =>
              v.toLowerCase().includes(sv.toLowerCase()) ||
              sv.toLowerCase().includes(v.toLowerCase()),
          ),
        ),
      );
    }

    // 5. Room Amenities
    if (selectedRoomAmenities.length > 0) {
      list = list.filter((hotel) =>
        selectedRoomAmenities.every((ra) =>
          (hotel.roomAmenities || []).some((hra) =>
            hra.toLowerCase().includes(ra.toLowerCase()),
          ),
        ),
      );
    }

    // 6. Chains
    if (selectedChains.length > 0) {
      list = list.filter((hotel) =>
        selectedChains.some((c) =>
          (hotel.chain || "").toLowerCase().includes(c.toLowerCase()),
        ),
      );
    }

    // 7. Hotel Amenities
    if (selectedAmenities.length > 0) {
      list = list.filter((hotel) =>
        selectedAmenities.every((a) => {
          const target = a.toLowerCase();
          return (hotel.amenities || []).some((ha) => {
            const h = ha.toLowerCase();
            if (h.includes(target) || target.includes(h)) return true;
            if (
              target.includes("wifi") &&
              (h.includes("wifi") || h.includes("wi-fi"))
            )
              return true;
            if (target.includes("breakfast") && h.includes("breakfast"))
              return true;
            if (target.includes("pool") && h.includes("pool")) return true;
            if (
              target.includes("gym") &&
              (h.includes("gym") || h.includes("fitness"))
            )
              return true;
            if (target.includes("spa") && h.includes("spa")) return true;
            if (target.includes("restaurant") && h.includes("restaurant"))
              return true;
            return false;
          });
        }),
      );
    }

    // 8. Deals & Offers
    if (selectedDeals.length > 0) {
      list = list.filter((hotel) =>
        selectedDeals.some((sd) =>
          (hotel.deals || []).some((d) =>
            d.toLowerCase().includes(sd.toLowerCase()),
          ),
        ),
      );
    }

    // 9. Flexible Check-In/Out
    if (selectedFlex.length > 0) {
      list = list.filter((hotel) =>
        selectedFlex.some((sf) =>
          (hotel.flexCheckIn || []).some((f) =>
            f.toLowerCase().includes(sf.toLowerCase()),
          ),
        ),
      );
    }

    // Sorting
    if (sort === "price") {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === "price_high") {
      list.sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [
    hotels,
    searchQuery,
    maxPrice,
    minRating,
    selectedLocations,
    selectedViews,
    selectedRoomAmenities,
    selectedChains,
    selectedAmenities,
    selectedDeals,
    selectedFlex,
    sort,
  ]);

  const visibleHotels = useMemo(() => {
    return shown.slice(0, visibleCount);
  }, [shown, visibleCount]);

  const handleObserver = useCallback(
    (entries) => {
      const target = entries[0];
      if (
        target.isIntersecting &&
        visibleCount < shown.length &&
        !loadingMore &&
        !loading
      ) {
        setLoadingMore(true);
        setTimeout(() => {
          setVisibleCount((prev) => Math.min(prev + 4, shown.length));
          setLoadingMore(false);
        }, 500);
      }
    },
    [visibleCount, shown.length, loadingMore, loading],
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
    sessionStorage.setItem(`hotel-result:${hotel.id}`, JSON.stringify(hotel));
    navigate(`/hotels/${hotel.id}`);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="sb-app-bg sb-hotel-bg">
      <div className="sb-hotel-bg-overlay" />
      <Header />

      {isFetching && <div className="sb-top-preloader" />}

      <div className="sb-search-header-wrap">
        <CompactHotelSearchBar
          initialSearch={currentSearch}
          onSearch={handleSearchSubmit}
        />
      </div>

      <main className="sb-results-layout">
        {/* Expanded 10-Section Professional Sidebar Filter Panel */}
        <aside className="hsb-filters">
          <div className="hsb-filter-head">
            <h3>Filters</h3>
            <button type="button" onClick={resetFilters}>
              Clear all
            </button>
          </div>

          {/* TOP SEARCHBOX */}
          <section className="hsb-filter-group">
            <h4>Search Hotel</h4>
            <div className="hsb-filter-search-box">
              <i className="bi bi-search" />
              <input
                type="text"
                placeholder="Hotel name or landmark..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </section>

          {/* 1. PRICE PER ROOM/NIGHT (INCLUDING TAXES) */}
          <section className="hsb-filter-group">
            <h4>1. Price per Room/Night</h4>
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

          {/* 2. USER RATING */}
          <section className="hsb-filter-group">
            <h4>2. User Rating</h4>
            {[
              { label: "4.5 & Above (Exceptional)", value: 4.5 },
              { label: "4.0 & Above (Very Good)", value: 4.0 },
              { label: "3.5 & Above (Good)", value: 3.5 },
              { label: "All Ratings", value: 0 },
            ].map((rating) => (
              <label key={rating.value} className="sb-radio-label">
                <input
                  type="radio"
                  name="userRating"
                  checked={minRating === rating.value}
                  onChange={() => setMinRating(rating.value)}
                />
                <span>{rating.label}</span>
              </label>
            ))}
          </section>

          {/* 3. TOP LOCATIONS */}
          <section className="hsb-filter-group">
            <h4>3. Top Locations</h4>
            {[
              "City Center",
              "Airport Zone",
              "Beachfront / Marine Drive",
              "Business District",
              "Suburbs",
            ].map((loc) => (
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

          {/* 4. ROOM VIEWS */}
          <section className="hsb-filter-group">
            <h4>4. Room Views</h4>
            {["City View", "Sea View", "Pool View", "Garden View"].map(
              (view) => (
                <label key={view} className="sb-checkbox-label">
                  <input
                    type="checkbox"
                    checked={selectedViews.includes(view)}
                    onChange={() => toggleArrayFilter(setSelectedViews, view)}
                  />
                  <span>{view}</span>
                </label>
              ),
            )}
          </section>

          {/* 5. ROOM AMENITIES */}
          <section className="hsb-filter-group">
            <h4>5. Room Amenities</h4>
            {["King Bed", "Balcony", "Jacuzzi", "Bathtub", "Mini Bar"].map(
              (ram) => (
                <label key={ram} className="sb-checkbox-label">
                  <input
                    type="checkbox"
                    checked={selectedRoomAmenities.includes(ram)}
                    onChange={() =>
                      toggleArrayFilter(setSelectedRoomAmenities, ram)
                    }
                  />
                  <span>{ram}</span>
                </label>
              ),
            )}
          </section>

          {/* 6. CHAINS */}
          <section className="hsb-filter-group">
            <h4>6. Hotel Chains</h4>
            {[
              "Taj Hotels",
              "Marriott",
              "Hyatt",
              "Radisson",
              "Lemon Tree",
              "Independent / Boutique",
            ].map((chain) => (
              <label key={chain} className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedChains.includes(chain)}
                  onChange={() => toggleArrayFilter(setSelectedChains, chain)}
                />
                <span>{chain}</span>
              </label>
            ))}
          </section>

          {/* 7. AMENITIES */}
          <section className="hsb-filter-group">
            <h4>7. Amenities</h4>
            {[
              "Free Wi-Fi",
              "Swimming Pool",
              "Breakfast Included",
              "Gym / Fitness Center",
              "Spa & Wellness",
              "Restaurant",
            ].map((amenity) => (
              <label key={amenity} className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedAmenities.includes(amenity)}
                  onChange={() =>
                    toggleArrayFilter(setSelectedAmenities, amenity)
                  }
                />
                <span>{amenity}</span>
              </label>
            ))}
          </section>

          {/* 8. DEALS & OFFERS */}
          <section className="hsb-filter-group">
            <h4>8. Deals & Offers</h4>
            {[
              "Free Breakfast Deal",
              "Member Discount 15%",
              "Pay @ Hotel Available",
              "Zero Cancellation Fee",
            ].map((deal) => (
              <label key={deal} className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedDeals.includes(deal)}
                  onChange={() => toggleArrayFilter(setSelectedDeals, deal)}
                />
                <span>{deal}</span>
              </label>
            ))}
          </section>

          {/* 9. FLEXIBLE CHECK-IN/OUT */}
          <section className="hsb-filter-group">
            <h4>9. Flexible Check-In/Out</h4>
            {["24-Hour Check-In", "Early Check-In", "Late Check-Out"].map(
              (flex) => (
                <label key={flex} className="sb-checkbox-label">
                  <input
                    type="checkbox"
                    checked={selectedFlex.includes(flex)}
                    onChange={() => toggleArrayFilter(setSelectedFlex, flex)}
                  />
                  <span>{flex}</span>
                </label>
              ),
            )}
          </section>

          {/* 10. BACK TO TOP BUTTON */}
          <div className="hsb-filter-back-top-wrap">
            <button
              type="button"
              className="sb-btn-back-to-top"
              onClick={scrollToTop}
            >
              <i className="bi bi-arrow-up-circle-fill" /> Back to Top
            </button>
          </div>
        </aside>

        {/* Main Results Container */}
        <section className="sb-flight-results">
          <div className="sb-result-head">
            <div>
              <h2>
                {shown.length} Stays for {nights} Night{nights > 1 ? "s" : ""}{" "}
                in {currentSearch.city}
              </h2>
              <p>
                Prices include taxes and MakeMyTrip / Yatra exclusive discounts
              </p>
            </div>

            {/* Custom Sort Dropdown */}
            <SortDropdown sort={sort} setSort={setSort} />
          </div>

          {loading && (
            <div className="sb-skeleton-container">
              <SkeletonHotelCard />
              <SkeletonHotelCard />
              <SkeletonHotelCard />
              <SkeletonHotelCard />
            </div>
          )}

          {error && !loading && (
            <div className="sb-empty">
              <h3>Unable to search hotels</h3>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && (
            <div className="sb-hotel-cards-list">
              {shown.length === 0 ? (
                <div className="sb-empty">
                  <h3>No hotels match your specific filters</h3>
                  <p>Try clearing or resetting some filter selections.</p>
                  <button className="sb-primary" onClick={resetFilters}>
                    Clear All Filters
                  </button>
                </div>
              ) : (
                visibleHotels.map((hotel) => (
                  <article
                    className="sb-hotel-card-item"
                    key={hotel.id}
                    onClick={() => openHotel(hotel)}
                  >
                    <div className="sb-hotel-card-media">
                      <LazyHotelImage src={hotel.imageUrl} alt={hotel.name} />

                      {hotel.discountPercent > 0 && (
                        <span className="sb-hotel-badge-discount">
                          {hotel.discountPercent}% OFF
                        </span>
                      )}

                      <button
                        type="button"
                        className={`sb-hotel-wishlist-btn ${
                          wishlist.has(hotel.id) ? "active" : ""
                        }`}
                        onClick={(e) => toggleWishlist(e, hotel.id)}
                        aria-label="Wishlist hotel"
                      >
                        <i
                          className={`bi ${
                            wishlist.has(hotel.id)
                              ? "bi-heart-fill"
                              : "bi-heart"
                          }`}
                        />
                      </button>

                      <span className="sb-hotel-photo-badge">
                        <i className="bi bi-camera" /> {hotel.photoCount} Photos
                      </span>
                    </div>

                    <div className="sb-hotel-card-main">
                      <div className="sb-hotel-card-header">
                        <div>
                          <div className="sb-hotel-title-row">
                            <h3>{hotel.name}</h3>
                            <span className="sb-hotel-stars">
                              {Array.from({
                                length: hotel.starRating || 4,
                              }).map((_, idx) => (
                                <i key={idx} className="bi bi-star-fill" />
                              ))}
                            </span>
                          </div>
                          <p className="sb-hotel-location">
                            <i className="bi bi-geo-alt-fill" />{" "}
                            {hotel.location}
                          </p>
                        </div>

                        <div className="sb-hotel-rating-box">
                          <div className="sb-hotel-rating-score">
                            {hotel.rating.toFixed(1)}
                          </div>
                          <div className="sb-hotel-rating-text">
                            <b>{hotel.ratingLabel}</b>
                            <small>{hotel.reviewCount} reviews</small>
                          </div>
                        </div>
                      </div>

                      <div className="sb-hotel-card-tags">
                        {hotel.tags.map((tag) => (
                          <span key={tag} className="sb-hotel-tag-pill">
                            <i className="bi bi-check-circle-fill" /> {tag}
                          </span>
                        ))}
                      </div>

                      <div className="sb-hotel-card-amenities">
                        {hotel.amenities.slice(0, 4).map((amenity) => (
                          <span key={amenity} className="sb-hotel-amenity-chip">
                            {amenity}
                          </span>
                        ))}
                      </div>

                      <div className="sb-hotel-card-footer">
                        <div className="sb-hotel-perk-note">
                          <i className="bi bi-shield-check" />{" "}
                          {hotel.deals[0] || "Exclusive Deal"} · Free
                          Cancellation available
                        </div>

                        <div className="sb-hotel-price-cta">
                          <div className="sb-hotel-price-block">
                            {hotel.originalPrice > hotel.price && (
                              <span className="sb-hotel-old-price">
                                {money(hotel.originalPrice)}
                              </span>
                            )}
                            <div className="sb-hotel-current-price">
                              <b>{money(hotel.price)}</b>
                              <small>/ night</small>
                            </div>
                            <span className="sb-hotel-tax-note">
                              + {money(Math.round(hotel.price * 0.12))} taxes &
                              fees
                            </span>
                          </div>

                          <button
                            type="button"
                            className="sb-btn-view-hotel"
                            onClick={(e) => {
                              e.stopPropagation();
                              openHotel(hotel);
                            }}
                          >
                            View Hotel <i className="bi bi-chevron-right" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))
              )}

              <div ref={sentinelRef} className="sb-infinite-sentinel">
                {loadingMore && (
                  <div className="sb-infinite-loading">
                    <SkeletonHotelCard />
                    <p className="sb-infinite-text">
                      <i className="bi bi-arrow-repeat sb-spin" /> Loading more
                      stays...
                    </p>
                  </div>
                )}
              </div>

              {!loadingMore && visibleCount < shown.length && (
                <div className="sb-load-more-wrap">
                  <button
                    type="button"
                    className="sb-btn-load-more"
                    onClick={() =>
                      setVisibleCount((prev) =>
                        Math.min(prev + 4, shown.length),
                      )
                    }
                  >
                    Load More Stays ({shown.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <InternalLinkSection
        title={popularCities.title}
        description={popularCities.description}
      >
        <PopularLinks
          links={popularCities.links}
          ariaLabel={popularCities.title}
        />
      </InternalLinkSection>
    </div>
  );
}