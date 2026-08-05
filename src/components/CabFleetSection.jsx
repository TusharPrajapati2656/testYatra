import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import CabCard from "./CabCard";
import api from "../services/api";
import "./CabFleetSection.css";

const REAL_CAR_PHOTOS = {
  sedan: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&auto=format&fit=crop&q=80",
  suv: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80",
  hatchback: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop&q=80",
  luxury: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80",
  // Distinct photo for the premium-SUV tier so it doesn't collide with the
  // "MUV / SUV" (Ertiga) card, which already uses `suv` above.
  innova: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop&q=80",
};

const AI_CAB_IMAGES = {
  sedan: REAL_CAR_PHOTOS.sedan,
  suv: REAL_CAR_PHOTOS.suv,
  hatchback: REAL_CAR_PHOTOS.hatchback,
  luxury: REAL_CAR_PHOTOS.luxury,
  default: REAL_CAR_PHOTOS.suv,
};

const VARIED_ROUTES = [
  { pickup: "Delhi", drop: "Agra" },
  { pickup: "Delhi", drop: "Jaipur" },
  { pickup: "Delhi", drop: "Chandigarh" },
  { pickup: "New Delhi Stn", drop: "IGI Airport T3" },
  { pickup: "Gurugram", drop: "Noida Film City" },
  { pickup: "Faridabad", drop: "Cyber Hub" },
  { pickup: "Delhi", drop: "Dehradun" },
  { pickup: "Delhi", drop: "Shimla" },
];

const FALLBACK_FLEET_CABS = [
  {
    id: "fleet-dzire",
    name: "Dzire or Similar",
    category: "Executive Sedan",
    image: REAL_CAR_PHOTOS.sedan,
    seats: 4,
    ac: true,
    rating: 4.8,
    etaMinutes: 8,
    distanceKm: 15,
    fare: { amount: 1499, currency: "INR" },
    pickup: "Delhi",
    drop: "Agra",
    availability: "available",
  },
  {
    id: "fleet-ertiga",
    name: "Ertiga or Similar",
    category: "MUV / SUV",
    image: REAL_CAR_PHOTOS.suv,
    seats: 6,
    ac: true,
    rating: 4.9,
    etaMinutes: 10,
    distanceKm: 15,
    fare: { amount: 2299, currency: "INR" },
    pickup: "Delhi",
    drop: "Jaipur",
    availability: "available",
  },
  {
    id: "fleet-innova",
    name: "Innova Crysta",
    category: "Premium SUV",
    image: REAL_CAR_PHOTOS.innova,
    seats: 7,
    ac: true,
    rating: 4.9,
    etaMinutes: 12,
    distanceKm: 15,
    fare: { amount: 3199, currency: "INR" },
    pickup: "Delhi",
    drop: "Chandigarh",
    availability: "available",
  },
  {
    id: "fleet-wagonr",
    name: "WagonR or Similar",
    category: "Compact Hatchback",
    image: REAL_CAR_PHOTOS.hatchback,
    seats: 4,
    ac: true,
    rating: 4.7,
    etaMinutes: 5,
    distanceKm: 15,
    fare: { amount: 999, currency: "INR" },
    pickup: "New Delhi Stn",
    drop: "IGI Airport T3",
    availability: "available",
  },
  {
    id: "fleet-luxury",
    name: "Camry / Mercedes",
    category: "Luxury Sedan",
    image: REAL_CAR_PHOTOS.luxury,
    seats: 4,
    ac: true,
    rating: 5.0,
    etaMinutes: 15,
    distanceKm: 15,
    fare: { amount: 5499, currency: "INR" },
    pickup: "Gurugram",
    drop: "Noida Film City",
    availability: "available",
  }
];

const POPULAR_TAXI_TOURS = [
  {
    id: "delhi-jaipur-taxi",
    title: "Delhi to Jaipur Taxi",
    desc: "Distance: 275 km and one side taxi available for Rs 3000 & round trip taxi fare starts from Rs 11 per km.",
    image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=600&auto=format&fit=crop&q=80",
    fromCity: "Delhi",
    toCity: "Jaipur",
  },
  {
    id: "delhi-manali-taxi",
    title: "Delhi to Manali Taxi",
    desc: "Distance: 550 km and one side taxi available for Rs 7500 & round trip for Rs 11 per km in sedan car. View all details.",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600&auto=format&fit=crop&q=80",
    fromCity: "Delhi",
    toCity: "Manali",
  },
  {
    id: "delhi-agra-taxi",
    title: "Delhi to Agra Taxi",
    desc: "Distance: 250 km and one way cab is available for Rs 3000-4000. Round trip fare at Rs 11 per km & same day tours at best fare are available.",
    image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=600&auto=format&fit=crop&q=80",
    fromCity: "Delhi",
    toCity: "Agra",
  },
  {
    id: "delhi-shimla-taxi",
    title: "Delhi to Shimla Taxi",
    desc: "Distance: 350 km and you can plan a 4 days trip here with our Delhi to Shimla taxi available at Rs 11 per km fare.",
    image: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=600&auto=format&fit=crop&q=80",
    fromCity: "Delhi",
    toCity: "Shimla",
  },
  {
    id: "delhi-udaipur-taxi",
    title: "Delhi to Udaipur Taxi",
    desc: "Distance: 660 km and one side taxi available for Rs 8500 & round trip taxi fare starts from Rs 11 per km.",
    image: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=600&auto=format&fit=crop&q=80",
    fromCity: "Delhi",
    toCity: "Udaipur",
  },
  {
    id: "delhi-haridwar-taxi",
    title: "Delhi to Haridwar Taxi",
    desc: "Distance: 220 km and one side taxi available for Rs 2800 & round trip taxi fare starts from Rs 11 per km.",
    image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=600&auto=format&fit=crop&q=80",
    fromCity: "Delhi",
    toCity: "Haridwar",
  },
  {
    id: "delhi-chandigarh-taxi",
    title: "Delhi to Chandigarh Taxi",
    desc: "Distance: 245 km and one side taxi available for Rs 3200 & round trip for Rs 11 per km in sedan car.",
    image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600&auto=format&fit=crop&q=80",
    fromCity: "Delhi",
    toCity: "Chandigarh",
  },
  {
    id: "delhi-rishikesh-taxi",
    title: "Delhi to Rishikesh Taxi",
    desc: "Distance: 240 km and one side taxi available for Rs 3100 & round trip taxi fare starts from Rs 11 per km.",
    image: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=600&auto=format&fit=crop&q=80",
    fromCity: "Delhi",
    toCity: "Rishikesh",
  },
  {
    id: "delhi-amritsar-taxi",
    title: "Delhi to Amritsar Taxi",
    desc: "Distance: 450 km and one side taxi available for Rs 6200 & round trip for Rs 11 per km in sedan car.",
    image: "https://images.unsplash.com/photo-1514222709107-a180c68d72b4?w=600&auto=format&fit=crop&q=80",
    fromCity: "Delhi",
    toCity: "Amritsar",
  },
  {
    id: "delhi-nainital-taxi",
    title: "Delhi to Nainital Taxi",
    desc: "Distance: 320 km and one side taxi available for Rs 4200 & round trip for Rs 11 per km in hill cabs.",
    image: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?w=600&auto=format&fit=crop&q=80",
    fromCity: "Delhi",
    toCity: "Nainital",
  },
];

const SIGHTSEEING_PACKAGES = POPULAR_TAXI_TOURS;

function CabFleetSection() {
  const navigate = useNavigate();
  const [cabs, setCabs] = useState(FALLBACK_FLEET_CABS);
  const [status, setStatus] = useState("success");
  const trackRef = useRef(null);
  const sightseeingScrollRef = useRef(null);

  // ---- Category Filter State ----
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const filterDropdownRef = useRef(null);

  // Derive unique categories from cabs
  const allCategories = useMemo(() => {
    const cats = new Set(cabs.map((c) => c.category || "Other"));
    return Array.from(cats).sort((a, b) => a.localeCompare(b));
  }, [cabs]);

  // Top 5 most common categories for navtabs
  const top5Categories = useMemo(() => {
    const counts = {};
    for (const cab of cabs) {
      const cat = cab.category || "Other";
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([cat]) => cat);
  }, [cabs]);

  // Filtered cab list
  const filteredCabs = useMemo(() => {
    if (selectedCategory === "all") return cabs;
    return cabs.filter((c) => (c.category || "Other") === selectedCategory);
  }, [cabs, selectedCategory]);

  // Close dropdown on outside click / Escape
  const closeFilter = useCallback(() => setFilterOpen(false), []);
  useEffect(() => {
    if (!filterOpen) return;
    const onPointerDown = (e) => {
      if (filterDropdownRef.current && !filterDropdownRef.current.contains(e.target)) closeFilter();
    };
    const onKeyDown = (e) => { if (e.key === "Escape") closeFilter(); };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [filterOpen, closeFilter]);

  const selectedLabel = selectedCategory === "all" ? "All Types" : selectedCategory;

  const handleSightseeingScroll = (direction) => {
    if (sightseeingScrollRef.current) {
      const scrollAmount = 340;
      sightseeingScrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const handleViewPackageDetails = (city) => {
    const searchData = {
      pickup: "Delhi",
      drop: city,
      from: "Delhi",
      to: city,
      tripType: "outstation",
      pickupDate: new Date().toISOString().slice(0, 10),
      pickupTime: "09:30",
    };
    navigate(`/cab-results?from=Delhi&to=${encodeURIComponent(city)}&tripType=outstation`, {
      state: searchData
    });
  };

  const handleViewTaxiTourDetails = (tour) => {
    navigate(`/cab/tour-details?tour=${tour.id}`, {
      state: tour,
    });
  };

  useEffect(() => {
    let active = true;

    const loadFleet = async () => {
      try {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const { data } = await api.post("/api/cabs/quote", {
          tripType: 1,
          cabType: [1, 2, 3, 5, 6, 72, 73, 74],
          routes: [{
            source: {
              address: "New Delhi Railway Station",
              name: "New Delhi Railway Station",
              coordinates: { latitude: 28.6429, longitude: 77.2195 },
            },
            destination: {
              address: "Indira Gandhi International Airport",
              name: "Indira Gandhi International Airport",
              coordinates: { latitude: 28.5562, longitude: 77.1 },
            },
            startDate: tomorrow.toISOString().slice(0, 10),
            startTime: "09:30:00",
          }],
        });

        const liveCabs = (data?.data?.cabRate || []).map((rate, index) => {
          const cab = rate.cab || {};
          const cabCategory = (cab.category || cab.type || "Cab").toLowerCase();
          
          let aiImage = AI_CAB_IMAGES.default;
          if (cabCategory.includes("luxury") || cabCategory.includes("prime")) aiImage = AI_CAB_IMAGES.luxury;
          else if (cabCategory.includes("suv")) aiImage = AI_CAB_IMAGES.suv;
          else if (cabCategory.includes("sedan")) aiImage = AI_CAB_IMAGES.sedan;
          else if (cabCategory.includes("mini") || cabCategory.includes("hatchback")) aiImage = AI_CAB_IMAGES.hatchback;

          const route = VARIED_ROUTES[index % VARIED_ROUTES.length];
          return {
            id: String(cab.id ?? rate.cabType ?? rate.id ?? `cab-${index}`),
            name: cab.type || cab.category || "Toyota Innova Crysta",
            category: cab.category || cab.type || "SUV",
            // Always our own stock photo — the GDS/cab-quote API's `cab.image`
            // is unreliable (broken links, mismatched cars), so it's ignored.
            image: aiImage,
            seats: Number(cab.seatingCapacity || 7),
            ac: cab.ac !== false,
            rating: Number(cab.rating || 4.9),
            etaMinutes: Number(rate.etaMinutes || 10),
            distanceKm: Number(rate.distance || 15),
            fare: { amount: Number(rate.fare?.totalAmount || 2499), currency: "INR" },
            pickup: cab.pickup || route.pickup,
            drop: cab.drop || route.drop,
            availability: "available",
          };
        }).filter((cab) => cab.fare.amount > 0);

        if (active) {
          if (liveCabs.length > 0) {
            setCabs(liveCabs);
          } else {
            setCabs(FALLBACK_FLEET_CABS);
          }
          setStatus("success");
        }
      } catch {
        if (active) {
          setCabs(FALLBACK_FLEET_CABS);
          setStatus("success");
        }
      }
    };

    loadFleet();
    return () => { active = false; };
  }, []);

  // Carousel Navigation Handler
  const handleScroll = (direction) => {
    if (trackRef.current) {
      const scrollAmount = trackRef.current.clientWidth; // Scrolls 1 full page view
      trackRef.current.scrollBy({
        left: direction === "next" ? scrollAmount : -scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="cab-fleet" aria-labelledby="cab-fleet-heading">
      <div className="cab-fleet__container">
        <div className="cab-fleet__header">
          <h2 id="cab-fleet-heading" className="cab-fleet__heading">
            Choose your ride
          </h2>
        </div>

        {/* ----------- Category Filter Bar (Navtabs + Dropdown) ----------- */}
        <div className="cab-fleet__filter-bar">
          {/* Navtabs */}
          <nav className="cab-fleet__navtabs" aria-label="Filter cabs by type">
            <button
              type="button"
              className={`cab-fleet__tab${selectedCategory === "all" ? " is-active" : ""}`}
              onClick={() => setSelectedCategory("all")}
            >
              All Cabs
            </button>
            {top5Categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cab-fleet__tab${selectedCategory === cat ? " is-active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </nav>

          {/* Filter Dropdown */}
          <div className="cab-fleet__filter-dropdown" ref={filterDropdownRef}>
            <button
              type="button"
              className={`cab-fleet__trigger${filterOpen ? " is-open" : ""}`}
              onClick={() => setFilterOpen((v) => !v)}
              aria-haspopup="listbox"
              aria-expanded={filterOpen}
              aria-label={`Filter by cab type. Current: ${selectedLabel}`}
            >
              <span className="cab-fleet__trigger-icon" aria-hidden="true">
                <i className="bi bi-car-front-fill" />
              </span>
              <span className="cab-fleet__trigger-text">
                <span className="cab-fleet__trigger-label">Cab Type</span>
                <span className="cab-fleet__trigger-value">{selectedLabel}</span>
              </span>
              <i
                className={`bi bi-chevron-down cab-fleet__chevron${filterOpen ? " is-open" : ""}`}
                aria-hidden="true"
              />
            </button>

            {filterOpen && (
              <ul className="cab-fleet__filter-menu" role="listbox" aria-label="Filter cabs by type">
                <li role="option" aria-selected={selectedCategory === "all"}>
                  <button
                    type="button"
                    className={`cab-fleet__filter-option${selectedCategory === "all" ? " is-active" : ""}`}
                    onClick={() => { setSelectedCategory("all"); closeFilter(); }}
                  >
                    <span>All Cabs</span>
                    <span className="cab-fleet__option-count">{cabs.length}</span>
                  </button>
                </li>
                {allCategories.map((cat) => (
                  <li key={cat} role="option" aria-selected={selectedCategory === cat}>
                    <button
                      type="button"
                      className={`cab-fleet__filter-option${selectedCategory === cat ? " is-active" : ""}`}
                      onClick={() => { setSelectedCategory(cat); closeFilter(); }}
                    >
                      <span>{cat}</span>
                      <span className="cab-fleet__option-count">
                        {cabs.filter((c) => (c.category || "Other") === cat).length}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {/* ----------------------------------------------------------------- */}

        {status === "loading" && <p className="cab-fleet__state">Loading available cabs...</p>}
        {status === "error" && <p className="cab-fleet__state">Live cab options are unavailable right now. Search for a ride to try again.</p>}
        {status === "success" && filteredCabs.length === 0 && (
          <div className="cab-fleet__empty">
            <i className="bi bi-car-front" aria-hidden="true" />
            <p>No cabs found for this type.</p>
            <button type="button" className="cab-fleet__reset" onClick={() => setSelectedCategory("all")}>Show all cabs</button>
          </div>
        )}

        {/* Carousel Slider Track with Floating Controls */}
        {filteredCabs.length > 0 && (
          <div className="cab-fleet__carousel-wrapper">
            <div className="cab-fleet__controls">
              <button 
                onClick={() => handleScroll("prev")} 
                className="cab-fleet__arrow cab-fleet__arrow--prev" 
                aria-label="Previous Cabs"
              >
                ‹
              </button>
              <button 
                onClick={() => handleScroll("next")} 
                className="cab-fleet__arrow cab-fleet__arrow--next" 
                aria-label="Next Cabs"
              >
                ›
              </button>
            </div>
            <div className="cab-fleet__track" ref={trackRef}>
              {filteredCabs.map((cab) => (
                <div key={cab.id} className="offers-section__slide">
                  <CabCard cab={cab} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Popular Cities Taxi tours section matching exact user screenshot design */}
        <div className="cab-sightseeing-section">
          <div className="cab-sightseeing__header">
            <h3 className="cab-sightseeing__heading">Popular Cities Taxi tours</h3>
            <p className="cab-sightseeing__subtitle">
              Below is some taxi tours of ours from Delhi, for which our cabs are regularly hired as return trip &amp; one side taxi.
            </p>
            <div className="cab-sightseeing__divider" />
          </div>

          <div className="cab-sightseeing__carousel-wrapper">
            <button
              type="button"
              className="cab-sightseeing__arrow cab-sightseeing__arrow--prev"
              onClick={() => handleSightseeingScroll("left")}
              aria-label="Previous Tours"
            >
              ‹
            </button>

            <div className="cab-sightseeing__track" ref={sightseeingScrollRef}>
              {POPULAR_TAXI_TOURS.map((tour) => (
                <div key={tour.id} className="sightseeing-card">
                  <div className="sightseeing-card__img-wrap">
                    <img
                      src={tour.image}
                      alt={tour.title}
                      className="sightseeing-card__img"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=600&auto=format&fit=crop&q=80";
                      }}
                    />
                  </div>
                  <div className="sightseeing-card__body">
                    <h4 className="sightseeing-card__title">{tour.title}</h4>
                    <p className="sightseeing-card__desc">{tour.desc}</p>
                    <button
                      type="button"
                      className="sightseeing-card__btn"
                      onClick={() => handleViewTaxiTourDetails(tour)}
                    >
                      VIEW DETAILS
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="cab-sightseeing__arrow cab-sightseeing__arrow--next"
              onClick={() => handleSightseeingScroll("right")}
              aria-label="Next Tours"
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CabFleetSection;