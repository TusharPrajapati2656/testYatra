import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../../services/api";
import { money, defaultHotelSearch, hotelList } from "../../shared/bookingData";
import { hotelOptions } from "../../../data/hotelData";
import Header from "../../../components/common/Header/Header";
import { SkeletonHotelCard } from "../../../components/common/Skelleton";
import CompactHotelSearchBar from "./CompactHotelSearchBar";
import SortDropdown from "./components/SortDropdown";
import HotelCard from "./components/HotelCard";
import HotelFilters from "./components/HotelFilters";
import ShareQuoteBar from "./components/ShareQuoteBar";
import ShareQuoteModal from "./components/ShareQuoteModal";
import CompareBar from "./components/CompareBar";
import CompareModal from "./components/CompareModal";
import { useHotelCompare } from "./hooks/useHotelCompare";
import { useSavedQuotes } from "./hooks/useSavedQuotes";
import { normalizeHotel } from "./utils/normalizeHotel";

import "./HotelResults.css";
import "./styles/hotelCardGroup.css";
import "./styles/hotelFilters.css";
import "./styles/shareQuote.css";
import "./styles/hotelCompare.css";

export default function HotelResults({
  setHotelSearch,
  hotelBooking,
  setHotelBooking,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const cityFromUrl = useMemo(() => {
    const city = new URLSearchParams(location.search).get("city");
    return city?.trim() || null;
  }, [location.search]);

  const rawSearch = {
    ...defaultHotelSearch,
    ...(location.state || {}),
    ...(cityFromUrl ? { city: cityFromUrl, destination: cityFromUrl } : {}),
  };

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

  const [sort, setSort] = useState("recommended");
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState("");
  const [wishlist, setWishlist] = useState(new Set());

  const [searchQuery, setSearchQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState(50000);
  const [selectedRatings, setSelectedRatings] = useState(["all"]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedViews, setSelectedViews] = useState([]);
  const [selectedRoomAmenities, setSelectedRoomAmenities] = useState([]);
  const [selectedChains, setSelectedChains] = useState([]);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedDeals, setSelectedDeals] = useState([]);
  const [selectedFlex, setSelectedFlex] = useState([]);

  const [visibleCount, setVisibleCount] = useState(5);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const sentinelRef = useRef(null);

  // Agent Share Quote state
  const [selectedQuoteHotels, setSelectedQuoteHotels] = useState([]);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [limitAlert, setLimitAlert] = useState(false);
  const [editingQuote, setEditingQuote] = useState(null);

  const {
    saveNew: saveQuote,
    update: updateQuote,
    saving: quoteSaving,
  } = useSavedQuotes({ autoLoad: false });

  const toggleQuoteHotel = useCallback((hotel) => {
    setSelectedQuoteHotels((prev) => {
      const exists = prev.some((h) => h.id === hotel.id);
      if (exists) {
        setLimitAlert(false);
        return prev.filter((h) => h.id !== hotel.id);
      }
      if (prev.length >= 5) {
        setLimitAlert(true);
        setIsQuoteModalOpen(true);
        return prev;
      }
      setLimitAlert(false);
      return [...prev, hotel];
    });
  }, []);

  const removeQuoteHotel = useCallback((hotelId) => {
    setSelectedQuoteHotels((prev) => prev.filter((h) => h.id !== hotelId));
  }, []);

  const clearQuote = useCallback(() => {
    setSelectedQuoteHotels([]);
    setLimitAlert(false);
    setEditingQuote(null);
  }, []);

  // Reopen a saved quote from Saved Quotes page / session
  useEffect(() => {
    const fromState = location.state?.reopenQuote;
    let quote = fromState;
    if (!quote) {
      try {
        const raw = sessionStorage.getItem("yatra_active_quote");
        if (raw) quote = JSON.parse(raw);
      } catch {
        /* ignore */
      }
    }
    if (!quote?.hotels?.length) return;

    setEditingQuote(quote);
    // Map snapshots back to selectable hotel shapes (price field required by margin calc)
    setSelectedQuoteHotels(
      quote.hotels.map((h) => ({
        ...h,
        price: h.originalPrice ?? h.price ?? h.finalPrice,
      }))
    );
    setIsQuoteModalOpen(true);
    sessionStorage.removeItem("yatra_active_quote");
  }, [location.state]);

  // Hotel comparison (max 5)
  const compare = useHotelCompare({ max: 5 });

  useEffect(() => {
    if (hotelBooking?.hotel) {
      setHotelBooking({ hotel: null, nights: 1 });
    }
  }, []);

  const resetFilters = () => {
    setSearchQuery("");
    setMaxPrice(50000);
    setSelectedRatings(["all"]);
    setSelectedLocations([]);
    setSelectedViews([]);
    setSelectedRoomAmenities([]);
    setSelectedChains([]);
    setSelectedAmenities([]);
    setSelectedDeals([]);
    setSelectedFlex([]);
  };

  useEffect(() => {
    let isSubscribed = true;

    const loadHotels = async () => {
      setLoading(true);
      setIsFetching(true);
      setError("");

      let search = { ...currentSearch };
      let fetchedHotels = [];
      const cityName = search.city || "Mumbai";

      try {
        if (!search.cityId) {
          try {
            const { data } = await api.get("/hotels/cities", {
              params: { query: cityName },
              validateStatus: (status) => status >= 200 && status < 300,
            });

            const match =
              (data?.cities || []).find(
                (city) =>
                  city.city_name?.toLowerCase() === cityName.toLowerCase(),
              ) || data?.cities?.[0];

            if (match) {
              search = {
                ...search,
                cityId: String(match.city_id),
                city: match.city_name || cityName,
              };
            }
          } catch {
            // Silently fall back if city resolution endpoint is unreachable
          }
        }

        if (search.cityId) {
          const searchNights = Math.max(
            1,
            Math.ceil(
              (new Date(search.checkOut) - new Date(search.checkIn)) / 86400000,
            ) || 1,
          );

          const { data } = await api.get("/hotels/search", {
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
                  children: Number(search.children) || 0,
                  childAges: [],
                },
              ]),
            },
            validateStatus: (status) => status >= 200 && status < 300,
          });

          if (Array.isArray(data?.hotels) && data.hotels.length > 0) {
            fetchedHotels = data.hotels.map((h) =>
              normalizeHotel(h, search.city),
            );
          }
        }
      } catch (err) {
        // Silently use client fallback stays when network API is offline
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

  const shown = useMemo(() => {
    let list = [...hotels];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (hotel) =>
          hotel.name.toLowerCase().includes(q) ||
          hotel.location.toLowerCase().includes(q),
      );
    }

    list = list.filter((hotel) => hotel.price <= maxPrice);

    if (selectedRatings.length > 0 && !selectedRatings.includes("all")) {
      list = list.filter((hotel) => {
        const r = hotel.rating || 0;
        return selectedRatings.some((val) => {
          if (val === 5) return r >= 4.5;
          if (val === 4) return r >= 3.5 && r < 4.5;
          if (val === 3) return r >= 2.5 && r < 3.5;
          return true;
        });
      });
    }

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

    if (selectedRoomAmenities.length > 0) {
      list = list.filter((hotel) =>
        selectedRoomAmenities.every((ra) =>
          (hotel.roomAmenities || []).some((hra) =>
            hra.toLowerCase().includes(ra.toLowerCase()),
          ),
        ),
      );
    }

    if (selectedChains.length > 0) {
      list = list.filter((hotel) =>
        selectedChains.some((c) =>
          (hotel.chain || "").toLowerCase().includes(c.toLowerCase()),
        ),
      );
    }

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

    if (selectedDeals.length > 0) {
      list = list.filter((hotel) =>
        selectedDeals.some((sd) =>
          (hotel.deals || []).some((d) =>
            d.toLowerCase().includes(sd.toLowerCase()),
          ),
        ),
      );
    }

    if (selectedFlex.length > 0) {
      list = list.filter((hotel) =>
        selectedFlex.some((sf) =>
          (hotel.flexCheckIn || []).some((f) =>
            f.toLowerCase().includes(sf.toLowerCase()),
          ),
        ),
      );
    }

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
    selectedRatings,
    selectedLocations,
    selectedViews,
    selectedRoomAmenities,
    selectedChains,
    selectedAmenities,
    selectedDeals,
    selectedFlex,
    sort,
  ]);

  const visibleHotels = useMemo(
    () => shown.slice(0, visibleCount),
    [shown, visibleCount],
  );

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

      <CompactHotelSearchBar
        initialSearch={currentSearch}
        onSearch={handleSearchSubmit}
      />

      <main className="sb-results-layout">
        <HotelFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          selectedRatings={selectedRatings}
          setSelectedRatings={setSelectedRatings}
          selectedLocations={selectedLocations}
          setSelectedLocations={setSelectedLocations}
          selectedViews={selectedViews}
          setSelectedViews={setSelectedViews}
          selectedRoomAmenities={selectedRoomAmenities}
          setSelectedRoomAmenities={setSelectedRoomAmenities}
          selectedChains={selectedChains}
          setSelectedChains={setSelectedChains}
          selectedAmenities={selectedAmenities}
          setSelectedAmenities={setSelectedAmenities}
          selectedDeals={selectedDeals}
          setSelectedDeals={setSelectedDeals}
          selectedFlex={selectedFlex}
          setSelectedFlex={setSelectedFlex}
          onReset={resetFilters}
          onScrollToTop={scrollToTop}
          isOpen={isFiltersOpen}
          onClose={() => setIsFiltersOpen(false)}
        />

        <section className="sb-flight-results">
          <div className="sb-result-head">
            <div className="result-header">
              <h2>
                {shown.length} Stays for {nights} Night{nights > 1 ? "s" : ""}{" "}
                in {currentSearch.city}
              </h2>
            </div>

            <div className="sb-result-head-actions">
              <button
                type="button"
                className="sb-btn-open-filters"
                onClick={() => setIsFiltersOpen(true)}
                aria-label="Open filters"
              >
                <i className="bi bi-sliders" />
                Filters
              </button>
              <SortDropdown sort={sort} setSort={setSort} />
            </div>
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
                  <HotelCard
                    key={hotel.id}
                    hotel={hotel}
                    isWishlisted={wishlist.has(hotel.id)}
                    onToggleWishlist={toggleWishlist}
                    onOpen={openHotel}
                    isQuoteSelected={selectedQuoteHotels.some(
                      (h) => h.id === hotel.id,
                    )}
                    onToggleQuote={toggleQuoteHotel}
                    isCompareSelected={compare.isSelected(hotel.id)}
                    onToggleCompare={compare.toggle}
                    compareDisabled={compare.isFull}
                  />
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

      <CompareBar
        hotels={compare.selected}
        max={compare.max}
        canCompare={compare.canCompare}
        limitReached={compare.limitReached}
        onRemove={compare.remove}
        onClear={compare.clear}
        onCompare={compare.openModal}
      />

      <CompareModal
        isOpen={compare.isModalOpen}
        hotels={compare.selected}
        onClose={compare.closeModal}
        onRemove={compare.remove}
        onViewDetails={(hotel) => {
          compare.closeModal();
          openHotel(hotel);
        }}
      />

      <ShareQuoteBar
        selectedHotels={selectedQuoteHotels}
        onOpenModal={() => setIsQuoteModalOpen(true)}
        onClear={clearQuote}
      />

      <ShareQuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => {
          setIsQuoteModalOpen(false);
          setEditingQuote(null);
        }}
        selectedHotels={selectedQuoteHotels}
        onRemoveHotel={removeQuoteHotel}
        limitReachedAlert={limitAlert}
        searchDetails={
          editingQuote?.searchDetails
            ? { ...currentSearch, ...editingQuote.searchDetails }
            : currentSearch
        }
        editingQuote={editingQuote}
        saving={quoteSaving}
        onSaved={async (draft) => {
          const saved = await saveQuote(draft);
          setEditingQuote(saved);
          return saved;
        }}
        onUpdated={async (id, draft) => {
          const saved = await updateQuote(id, draft);
          setEditingQuote(saved);
          return saved;
        }}
      />
    </div>
  );
}
