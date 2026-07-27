import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  cities,
  fareOptions,
  money,
  stopLabel,
  dateLabel,
  searchToParams,
  paramsToSearch,
} from "../../shared/bookingData";
import api from "../../../services/api";
import Header from "../../../components/common/Header/Header";
import SearchForm from "../SearchForm/SearchForm";
import FlightLogo from "../FlightLogo/FlightLogo";
import FareDrawer from "../FareDrawer/FareDrawer";
import FlightCard from "../../../components/components/FlightCard";
import InternalLinkSection from "../../../components/common/InternalLinks/InternalLinkSection";
import PopularRoutes from "../../../components/common/PopularRoutes/PopularRoutes";
import { useInternalLinks } from "../../../hooks/useInternalLinks";
import { useAuth } from "../../../context/AuthContext";
import { INTERNAL_LINK_SECTIONS } from "../../../constants/internalLinkSections";
import "./Results.css";

// Normalizes a GET /flights/search result into the flat shape the filters
// and <FlightCard> mapping below expect.
const mapApiFlight = (f) => ({
  id: f.id,
  airline: f.airline,
  flightNumber: f.flightNumber,
  code: f.airlineCode,
  depart: f.departTime,
  arrive: f.arrivalTime,
  duration: f.duration,
  stops: f.stops,
  price: f.price,
  depTerminal: "",
  arrTerminal: "",
  // Real value from the GDS when it reports one — no fabricated fallback;
  // FlightCard hides the badge entirely when this is missing.
  seats: f.seatsLeft,
});

export default function Results({ search, setSearch, chooseFlight }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [sort, setSort] = useState("recommended");
  const [airlineFilter, setAirlineFilter] = useState([]);
  const [stopFilters, setStopFilters] = useState([]);
  const [maxPrice, setMaxPrice] = useState(50000);
  const [activeFlight, setActiveFlight] = useState(null);
  const [fare, setFare] = useState("flex");
  // flightId -> FareOption[] (real fares from GET /flights/fares), filled in
  // automatically for every result once the search completes (see the
  // prefetch effect below), and reused by FareDrawer so opening "View Fares"
  // doesn't re-fetch what's already known.
  const [fareCache, setFareCache] = useState({});
  const [apiFlights, setApiFlights] = useState([]);
  const [searchStatus, setSearchStatus] = useState("loading"); // loading | success | error
  const [traceId, setTraceId] = useState(null);
  const [searchNotice, setSearchNotice] = useState(null);
  const popularRoutes = useInternalLinks(INTERNAL_LINK_SECTIONS.FLIGHT_ROUTES, { limit: 12 });
  const { user, openAuth } = useAuth();

  // If the URL already carries a search (direct link, refresh, browser
  // back/forward landing here, a shared /flights?from=...&to=... URL), adopt
  // it once on mount. After this, `search` state drives the URL below —
  // one-directional, so it can never fight with the effect underneath.
  useEffect(() => {
    const parsed = paramsToSearch(searchParams);
    if (parsed) setSearch(parsed);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- URL is only the initial seed, not synced back reactively
  }, []);

  // Keep the address bar reflecting the active search, like MMT/Yatra —
  // `replace` so tweaking a field doesn't spam browser history.
  useEffect(() => {
    if (!search?.from || !search?.to || !search?.departure) return;
    setSearchParams(searchToParams(search), { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setSearchParams identity is unstable across renders
  }, [
    search?.from,
    search?.to,
    search?.departure,
    search?.returnDate,
    search?.tripType,
    search?.adults,
    search?.children,
    search?.infants,
    search?.cabin,
    search?.fareType,
  ]);

  // Live search only — no bundled demo data. Re-runs on user so signing in
  // from the header refetches automatically, without a manual re-search.
  useEffect(() => {
    if (!search?.from || !search?.to || !search?.departure) {
      setApiFlights([]);
      setFareCache({});
      setSearchStatus("error");
      setSearchNotice({ type: "error", message: "Choose a route and date to search flights." });
      return;
    }

    if (search.tripType === "multi") {
      setApiFlights([]);
      setFareCache({});
      setTraceId(null);
      setSearchStatus("error");
      setSearchNotice({ type: "error", message: "Multi-city live search isn't available yet." });
      return;
    }

    let cancelled = false;
    setSearchStatus("loading");
    setSearchNotice(null);
    setFareCache({});

    const params = {
      from: search.from,
      to: search.to,
      date: search.departure,
      tripType: search.tripType === "round" ? "roundtrip" : "oneway",
      adults: search.adults || 1,
      children: search.children || 0,
      infants: search.infants || 0,
      class: search.cabin || "Economy",
    };
    if (params.tripType === "roundtrip" && search.returnDate) {
      params.returnDate = search.returnDate;
    }

    api
      .get("/flights/search", { params })
      .then(({ data }) => {
        if (cancelled) return;
        const list = Array.isArray(data.flights) ? data.flights : [];
        setApiFlights(list);
        setTraceId(data.traceId || null);
        setSearchStatus("success");
        if (!list.length) {
          setSearchNotice({
            type: "empty",
            message: "No flights found for this route and date.",
          });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setApiFlights([]);
        setTraceId(null);
        setSearchStatus("error");
        if (err.response?.status === 401) {
          setSearchNotice({
            type: "auth",
            message: "Sign in (top right) to search flights.",
          });
        } else {
          setSearchNotice({
            type: "error",
            message: err.response?.data?.error || "Couldn't load flights right now. Please try again.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    search?.from,
    search?.to,
    search?.departure,
    search?.returnDate,
    search?.tripType,
    search?.adults,
    search?.children,
    search?.infants,
    search?.cabin,
    user?.id,
  ]);

  // Auto-prefetch real fares for every result once the search completes, so
  // the "N fares" badge is populated without waiting for a click. Runs a
  // small worker pool (4 at a time) instead of firing all requests at once —
  // a page of 20-30 flights would otherwise mean 20-30 simultaneous GDS
  // calls. Already-cached flights (e.g. reused across a filter change) are
  // skipped.
  useEffect(() => {
    if (!traceId || !apiFlights.length) return;

    let cancelled = false;
    const queue = apiFlights.filter((f) => fareCache[f.id] === undefined);
    const CONCURRENCY = 4;

    const worker = async () => {
      while (!cancelled) {
        const f = queue.shift();
        if (!f) return;
        try {
          const { data } = await api.get("/flights/fares", {
            params: { resultIndex: f.id, traceId },
          });
          if (cancelled) return;
          const fares = Array.isArray(data.fares) ? data.fares : [];
          setFareCache((prev) => (prev[f.id] !== undefined ? prev : { ...prev, [f.id]: fares }));
        } catch {
          if (!cancelled) {
            setFareCache((prev) => (prev[f.id] !== undefined ? prev : { ...prev, [f.id]: [] }));
          }
        }
      }
    };

    Array.from({ length: CONCURRENCY }).forEach(() => worker());

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fareCache intentionally read once per new result set, not on every cache update
  }, [apiFlights, traceId]);

  const activeFlights = useMemo(() => apiFlights.map(mapApiFlight), [apiFlights]);

  const airlineOptions = useMemo(
    () => Array.from(new Set(activeFlights.map((f) => f.airline))),
    [activeFlights],
  );

  // Cheapest real fare per stop-count bucket, for the filter hints below —
  // null (hint hidden) until live results in that bucket actually exist.
  const cheapestByStopBucket = useMemo(() => {
    const buckets = { 0: null, 1: null, 2: null, multi: null };
    activeFlights.forEach((f) => {
      const key = f.stops >= 3 ? "multi" : f.stops;
      if (buckets[key] == null || f.price < buckets[key]) buckets[key] = f.price;
    });
    return buckets;
  }, [activeFlights]);

  // Widen the price slider once live fares load past the 4500-7000 defaults.
  useEffect(() => {
    if (!activeFlights.length) return;
    const prices = activeFlights.map((f) => f.price);
    setMaxPrice((prev) => Math.max(prev, ...prices));
  }, [activeFlights]);

  const priceFloor = Math.min(4500, ...activeFlights.map((f) => f.price));
  const priceCeil = Math.max(7000, ...activeFlights.map((f) => f.price));

  const shown = useMemo(() => {
    let list = activeFlights.filter(
      (f) =>
        f.price <= maxPrice &&
        (!stopFilters.length ||
          stopFilters.some((filter) =>
            filter === "multi" ? f.stops >= 3 : f.stops === Number(filter),
          )) &&
        (!airlineFilter.length || airlineFilter.includes(f.airline)),
    );
    if (sort === "cheapest") list.sort((a, b) => a.price - b.price);
    if (sort === "fastest")
      list.sort((a, b) => parseInt(a.duration) - parseInt(b.duration));
    return list;
  }, [activeFlights, sort, airlineFilter, stopFilters, maxPrice]);
  const toggleStop = (stop) =>
    setStopFilters((v) =>
      v.includes(stop) ? v.filter((x) => x !== stop) : [...v, stop],
    );
  const toggleAirline = (a) =>
    setAirlineFilter((v) =>
      v.includes(a) ? v.filter((x) => x !== a) : [...v, a],
    );
  const chooseFare = () => {
    // chooseFlight (not setBooking) so picking a different flight resets any
    // passenger/contact/seat data left over from a previous flight attempt —
    // see bookingRoutes.jsx.
    chooseFlight(
      // traceId rides along on the flight object so the seat-selection step
      // can call /flights/ssr for this exact result without Results.jsx
      // needing to stay mounted.
      activeFlight ? { ...activeFlight, traceId } : activeFlight,
      // The review/payment flow beyond this point is still demo-only, so a
      // live fare id (not present in the bundled fareOptions) falls back to
      // the first mock tier rather than leaving `fare` undefined.
      fareOptions.find((f) => f.id === fare) || fareOptions[0],
    );
    navigate("/review");
  };
  const handleFaresLoaded = (flightId, fares) => {
    setFareCache((prev) => (prev[flightId] !== undefined ? prev : { ...prev, [flightId]: fares }));
  };
  const handleModifySearch = () => {
    if (!user) {
      alert("Please login to search flights.");
      openAuth("login");
    }
    // Fields already update `search` live on change, so the effect above
    // has already fetched — this just gates the explicit Search click.
  };

  const originCity = cities.find((c) => c.code === search.from)?.city || search.from;
  const isLoading = searchStatus === "loading";

  return (
    <div className="sb-app-bg">
      <Header />
      <div className="sb-modify-wrap">
        <SearchForm
          value={search}
          onChange={setSearch}
          onSubmit={handleModifySearch}
          compact
        />
      </div>
      {searchNotice && (
        <div className={`sb-search-notice sb-search-notice--${searchNotice.type}`}>
          <i className="bi bi-info-circle" />
          <span>{searchNotice.message}</span>
        </div>
      )}
      <main className="sb-results-layout">
        <aside className="sb-filters">
          <div className="sb-filter-head">
            <h3>Filters</h3>
            <button
              onClick={() => {
                setAirlineFilter([]);
                setStopFilters([]);
                setMaxPrice(50000);
              }}
            >
              Clear all
            </button>
          </div>
          <section>
            <h4>Stops</h4>

            <label>
              <input
                type="checkbox"
                checked={stopFilters.includes("0")}
                onChange={() => toggleStop("0")}
              />
              <span>Non stop</span>
              {cheapestByStopBucket[0] != null && <small>from {money(cheapestByStopBucket[0])}</small>}
            </label>

            {[
              ["1", "1 stop"],
              ["2", "2 stops"],
              ["multi", "Multi stops"],
            ].map(([id, label]) => (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={stopFilters.includes(id)}
                  onChange={() => toggleStop(id)}
                />
                <span>{label}</span>
                {cheapestByStopBucket[id] != null && (
                  <small>from {money(cheapestByStopBucket[id])}</small>
                )}
              </label>
            ))}
          </section>
          <section>
            <h4>Airlines</h4>
            {airlineOptions.map((a) => (
              <label key={a}>
                <input
                  type="checkbox"
                  checked={airlineFilter.includes(a)}
                  onChange={() => toggleAirline(a)}
                />
                <span>{a}</span>
              </label>
            ))}
          </section>
          <section>
            <h4>Price per adult</h4>
            <input
              className="sb-range"
              type="range"
              min={priceFloor}
              max={priceCeil}
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
            <div className="sb-price-range">
              <span>{money(priceFloor)}</span>
              <b>{money(maxPrice)}</b>
            </div>
          </section>
          <section>
            <h4>Departure time</h4>
            <div className="sb-time-grid">
              {[
                ["sunrise", "Before 6 AM"],
                ["sun", "6 AM–12 PM"],
                ["brightness-high", "12–6 PM"],
                ["moon-stars", "After 6 PM"],
              ].map((x) => (
                <button key={x[1]}>
                  <i className={`bi bi-${x[0]}`} />
                  <small>{x[1]}</small>
                </button>
              ))}
            </div>
          </section>
        </aside>
        <section className="sb-flight-results">
          <div className="sb-result-head">
            <div>
              <h2>
                {isLoading ? `Searching flights from ${originCity}…` : `${shown.length} flights from ${originCity}`}
              </h2>
              <p>Prices include taxes and fees</p>
            </div>
            <div className="sb-sort">
              Sort by{" "}
              {["recommended", "cheapest", "fastest"].map((s) => (
                <button
                  key={s}
                  className={sort === s ? "active" : ""}
                  onClick={() => setSort(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          {isLoading ? (
            <div className="sb-empty sb-searching">
              <span className="sb-search-spinner" aria-hidden="true" />
              <h3>Searching flights…</h3>
              <p>
                Looking for the best fares from {search.from} to {search.to} on{" "}
                {dateLabel(search.departure)}.
              </p>
            </div>
          ) : activeFlights.length === 0 ? (
            <div className="sb-empty">
              <i className={`bi ${searchNotice?.type === "auth" ? "bi-shield-lock" : "bi-search"}`} />
              <h3>{searchNotice?.type === "auth" ? "Sign in to search flights" : "No flights found"}</h3>
              <p>{searchNotice?.message || "Try a different date or route."}</p>
            </div>
          ) : shown.length ? (
            shown.map((f) => {
              // Fallback-safe derived fields — align with actual
              // bookingData.js schema if field names differ.
              const flightNumber = f.flightNumber ?? f.no ?? f.id;
              const airlineCode =
                f.code ?? f.airline?.slice(0, 2).toUpperCase();

              return (
                <FlightCard
                  key={f.id}
                  flight={{
                    id: f.id,

                    badgeLabel: f.tag,

                    seatsLeft: f.seats,

                    // Populated automatically once the prefetch (or a prior
                    // "View Fares" open) has resolved for this flight —
                    // badge stays hidden until the real count is known.
                    fareCount: fareCache[f.id]?.length,

                    airline: {
                      name: f.airline,
                      flightNumber,
                      code: airlineCode,
                      colorKey: (f.airline || "airline").toLowerCase(),
                    },

                    departure: {
                      time: f.departTime ?? f.depart,
                      airportCode: search.from,
                      terminal: f.depTerminal,
                      city: search.from,
                    },

                    arrival: {
                      time: f.arrivalTime ?? f.arrive,
                      airportCode: search.to,
                      terminal: f.arrTerminal,
                      city: search.to,
                    },

                    durationLabel: f.duration,

                    stopLabel: stopLabel(f.stops),

                    price: f.price,

                    checkinBaggage: "15 kg",

                    mealAvailable: true,

                    legroomLabel: "Good legroom",

                    onTimePercent: 92,

                    baggageIncluded: true,

                    freeCancellation: true,
                  }}
                  onViewFares={() => setActiveFlight(f)}
                />
              );
            })
          ) : (
            <div className="sb-empty">
              <i className="bi bi-funnel" />
              <h3>No flights match these filters</h3>
              <p>Try raising the price limit or clearing a filter.</p>
            </div>
          )}
        </section>
        {loading && <Spinner />}
        {error && (
          <ErrorMsg
            message={error}
            onRetry={() => setRequestVersion((value) => value + 1)}
          />
        )}
      </main>

      <InternalLinkSection
        title={popularRoutes.title}
        description={popularRoutes.description}
      >
        <PopularRoutes
          routes={popularRoutes.links}
          ariaLabel={popularRoutes.title}
        />
      </InternalLinkSection>

      <FareDrawer
        // Remounts fresh on every flight switch so the previous flight's
        // fares/loading state can never flash before the new fetch resolves.
        key={activeFlight?.id ?? "none"}
        flight={activeFlight}
        selectedFare={fare}
        setSelectedFare={setFare}
        onClose={() => setActiveFlight(null)}
        onContinue={chooseFare}
        travellers={search.adults}
        from={search.from}
        to={search.to}
        traceId={traceId}
        cachedFares={activeFlight ? fareCache[activeFlight.id] : undefined}
        onFaresLoaded={handleFaresLoaded}
      />
    </div>
  );
}

function Spinner() {
  return (
    <div className="sb-empty" role="status" aria-live="polite">
      <span className="sb-spinner" />
      <p>Searching flights...</p>
    </div>
  );
}

function ErrorMsg({ message, onRetry }) {
  return (
    <div className="sb-empty" role="alert">
      <i className="bi bi-exclamation-circle" />
      <h3>Flights could not be loaded</h3>
      <p>{message}</p>
      <button className="sb-primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
