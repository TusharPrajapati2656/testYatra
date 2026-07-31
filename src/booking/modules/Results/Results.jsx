import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  cities,
  fareOptions,
  money,
  stopLabel,
  searchToParams,
  paramsToSearch,
  getFlightSectors,
  cabinClassParam,
} from "../../shared/bookingData";
import api from "../../../services/api";
import Header from "../../../components/common/Header/Header";
import FlightSearchBar from "../../../components/SearchBar/FlightSearchBar";
import FlightLogo from "../FlightLogo/FlightLogo";
import { SkeletonCard } from "../../../components/common/Skelleton";
import FareDrawer from "../FareDrawer/FareDrawer";
import FlightCard from "../../../components/components/FlightCard";
import InternalLinkSection from "../../../components/common/InternalLinks/InternalLinkSection";
import PopularRoutes from "../../../components/common/PopularRoutes/PopularRoutes";
import { useInternalLinks } from "../../../hooks/useInternalLinks";
import { useAuth } from "../../../context/AuthContext";
import { INTERNAL_LINK_SECTIONS } from "../../../constants/internalLinkSections";
import { AIRLINE_LOGOS } from "../../../data/airlineLogos";
import Tooltip from "../../../components/common/Tooltip/Tooltip";
import "./Results.css";

const formatLayover = (mins) => {
  if (!mins) return "";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

// "HH:MM" (real departTime from the backend, see mapApiFlight below) -> minutes
// since midnight, so departure-time sorting is a plain numeric compare.
const toMinutes = (hhmm) => {
  const [h, m] = (hhmm || "").split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

// Normalizes a GET /flights/search result into the flat shape the filters
// and <FlightCard> mapping below expect.
const mapApiFlight = (f) => ({
  id: f.id,
  airline: f.airline,
  flightNumber: f.flightNumber,
  code: f.airlineCode,
  from: f.from,
  to: f.to,
  depart: f.departTime,
  arrive: f.arrivalTime,
  duration: f.duration,
  stops: f.stops,
  // Per-stop airport/city + layover minutes for the connecting-flight
  // tooltip — real GDS data, undefined for non-stop flights.
  stopDetails: f.stopDetails,
  price: f.price,
  depTerminal: "",
  arrTerminal: "",
  // Real value from the GDS when it reports one — no fabricated fallback;
  // FlightCard hides the badge entirely when this is missing.
  seats: f.seatsLeft,
});

// The 20% (unfocused) column's card: logo, airline name, route (from/to),
// the two times, and price — nothing else. Clicking it both selects that
// flight and focuses this column, which is what makes it "open fully" into
// the full <FlightCard> (see RoundTripColumn below).
function CompactFlightRow({ flight, onSelect }) {
  return (
    <button type="button" className="sb-compact-flight-row" onClick={onSelect}>
      <div className="sb-compact-flight-top justify-content-center">
        <img src={AIRLINE_LOGOS[flight.airline]} alt={flight.airline} className="sb-compact-flight-logo" />
        <b className="sb-compact-flight-name">{flight.airline}</b>
      </div>
      <div className="sb-compact-flight-route justify-content-evenly">
        {flight.from} <i className="bi bi-arrow-right" aria-hidden="true" /> {flight.to}
      </div>
      <div className="sb-compact-flight-times justify-content-around">
        <span>{flight.depart}</span>
        {flight.stopDetails?.length ? (
          <Tooltip
            width={220}
            position="bottom"
            message={
              <div className="fl-stop-tooltip">
                {flight.stopDetails.map((s, i) => (
                  <div key={i}>
                    Stop at <b>{s.cityName || s.airport}</b> ({s.airport})
                    {s.layoverMins ? ` — ${formatLayover(s.layoverMins)} layover` : ""}
                  </div>
                ))}
              </div>
            }
          >
            <small className="sb-compact-flight-stop sb-compact-flight-stop--hoverable">
              <i className="bi bi-check-circle" aria-hidden="true" /> {stopLabel(flight.stops)}
            </small>
          </Tooltip>
        ) : (
          <small className="sb-compact-flight-stop">
            <i className="bi bi-check-circle" aria-hidden="true" /> {stopLabel(flight.stops)}
          </small>
        )}
        <span>{flight.arrive}</span>
      </div>
      <span className="sb-compact-flight-price text-center">{money(flight.price)}</span>
    </button>
  );
}

// One leg's column in the desktop round-trip layout — departure and return
// sit side by side, each with its own "N Departure/Return Flights" heading
// (mirroring the shared single-list heading's style) so the count always
// reflects that specific column's own filtered list, not a shared count.
// Whichever column is focused (see focusedLeg in the main component)
// renders every flight as the full <FlightCard>; the other renders every
// flight as the compact row above, only "opening fully" once the traveller
// focuses it.
function RoundTripColumn({
  variant,
  isFocused,
  isLoading,
  rawList,
  shownList,
  pick,
  onSelectFlight,
  onViewFares,
  buildFlightCardFlight,
  fromCode,
  toCode,
}) {
  const legLabel = variant === "departure" ? "Departure" : "Return";
  return (
    <div className={`sb-roundtrip-col sb-roundtrip-col--${variant}`}>
      <div className="sb-roundtrip-col-head">
        <h2>{isLoading ? `Searching ${legLabel.toLowerCase()} flights…` : `${shownList.length} ${legLabel} Flights`}</h2>
        <p>Choose your {legLabel.toLowerCase()} flight</p>
      </div>
      {isLoading ? (
        <div className="sb-flight-skeletons" aria-live="polite" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : rawList.length === 0 ? (
        <div className="sb-empty">
          <i className="bi bi-search" />
          <h3>No flights found</h3>
          <p>Try a different date or route.</p>
        </div>
      ) : shownList.length === 0 ? (
        <div className="sb-empty">
          <i className="bi bi-funnel" />
          <h3>No flights match these filters</h3>
          <p>Try raising the price limit or clearing a filter.</p>
        </div>
      ) : !isFocused ? (
        shownList.map((f) => (
          <CompactFlightRow key={f.id} flight={f} onSelect={() => onSelectFlight(f)} />
        ))
      ) : (
        shownList.map((f) => (
          <div
            key={f.id}
            className={`m-2 sb-roundtrip-card-wrap ${pick?.flight.id === f.id ? "selected" : ""}`}
            onClick={() => onSelectFlight(f)}
          >
            <FlightCard
              flight={buildFlightCardFlight(f, fromCode, toCode)}
              onViewFares={() => onViewFares(f)}
            />
          </div>
        ))
      )}
    </div>
  );
}

export default function Results({ search, setSearch, chooseFlight }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [sort, setSort] = useState("Departure");
  const [airlineFilter, setAirlineFilter] = useState([]);
  const [stopFilters, setStopFilters] = useState([]);
  const [maxPrice, setMaxPrice] = useState(7000);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [activeFlight, setActiveFlight] = useState(null);
  const [fare, setFare] = useState("flex");
  // flightId -> FareOption[] (real fares from GET /flights/fares), filled in
  // automatically for every result once the search completes (see the
  // prefetch effect below), and reused by FareDrawer so opening "View Fares"
  // doesn't re-fetch what's already known.
  const [fareCache, setFareCache] = useState({});
  const [apiFlights, setApiFlights] = useState([]);
  // Round trip: the same /flights/search response already carries a fully
  // independent return-leg list (own ResultIndexes) — no second search call
  // needed. `legStage` tracks which list is currently being shown/picked
  // from; `outboundPick` holds the outbound choice while the return leg is
  // being picked. Both stay unused (legStage never leaves "outbound") for a
  // one-way search.
  const [apiReturnFlights, setApiReturnFlights] = useState([]);
  const [legStage, setLegStage] = useState("outbound"); // "outbound" | "return"
  const [outboundPick, setOutboundPick] = useState(null); // { flight, fare }
  // Mirrors outboundPick for the return leg — both default to the cheapest
  // flight the moment their list loads (see the two effects below), so a
  // round trip is always bookable without forcing the user through
  // View Fares first; picking a fare via the drawer just replaces one.
  const [returnPick, setReturnPick] = useState(null); // { flight, fare }
  // Desktop only: which column is "in focus" and gets the wide (80%) side
  // of the departure/return split — starts on departure, switches to
  // whichever leg the traveller last interacted with.
  const [focusedLeg, setFocusedLeg] = useState("outbound"); // "outbound" | "return"
  const [searchStatus, setSearchStatus] = useState("loading"); // loading | success | error
  const [traceId, setTraceId] = useState(null);
  const [searchNotice, setSearchNotice] = useState(null);
  // Multi-city: each sector is its own independent one-way /flights/search
  // call (no combined multi-leg search response exists on the backend) —
  // one entry per sector in every array below, index-aligned with
  // getFlightSectors(search). Mirrors the round-trip outboundPick/
  // returnPick default-cheapest-then-replace-on-pick pattern, generalized
  // to N legs, with a switch bar (always visible, not just on mobile) in
  // place of the round-trip desktop 80/20 columns.
  const [multiLegFlights, setMultiLegFlights] = useState([]); // raw api flights per leg
  const [multiLegTraceIds, setMultiLegTraceIds] = useState([]);
  const [multiLegStatus, setMultiLegStatus] = useState([]); // "loading" | "success" | "empty" | "error" per leg
  const [multiLegPicks, setMultiLegPicks] = useState([]); // { flight, fare } | null per leg
  const [activeLegIndex, setActiveLegIndex] = useState(0);
  const popularRoutes = useInternalLinks(INTERNAL_LINK_SECTIONS.FLIGHT_ROUTES, { limit: 12 });
  const { user } = useAuth();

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
    // A fresh search invalidates any in-progress outbound→return picking —
    // otherwise a stale outbound pick could get paired with a freshly
    // searched return list (mismatched dates/trace).
    setLegStage("outbound");
    setOutboundPick(null);
    setReturnPick(null);
    setFocusedLeg("outbound");

    if (!search?.from || !search?.to || !search?.departure) {
      setApiFlights([]);
      setApiReturnFlights([]);
      setFareCache({});
      setSearchStatus("error");
      setSearchNotice({ type: "error", message: "Choose a route and date to search flights." });
      return;
    }

    if (search.tripType === "multi") {
      // Handled entirely by the dedicated multi-city effect below — this
      // one just makes sure no stale one-way/round-trip result lingers.
      setApiFlights([]);
      setApiReturnFlights([]);
      setFareCache({});
      setTraceId(null);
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
      class: cabinClassParam(search.cabin || "Economy"),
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
        setApiReturnFlights(Array.isArray(data.returnFlights) ? data.returnFlights : []);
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
        setApiReturnFlights([]);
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

  const multiLegs = useMemo(() => getFlightSectors(search), [search]);
  const isMultiCity = search?.tripType === "multi";

  // Multi-city: N independent one-way searches, one per sector, run in
  // parallel — each sector's cheapest result is auto-picked the moment it
  // loads, same as outboundPick/returnPick above.
  useEffect(() => {
    if (!isMultiCity) return;
    if (!multiLegs.every((l) => l.from && l.to && l.date)) {
      setMultiLegStatus(multiLegs.map(() => "error"));
      return;
    }

    let cancelled = false;
    setMultiLegFlights(multiLegs.map(() => []));
    setMultiLegTraceIds(multiLegs.map(() => null));
    setMultiLegStatus(multiLegs.map(() => "loading"));
    setMultiLegPicks(multiLegs.map(() => null));
    setActiveLegIndex(0);

    multiLegs.forEach((leg, idx) => {
      api
        .get("/flights/search", {
          params: {
            from: leg.from,
            to: leg.to,
            date: leg.date,
            tripType: "oneway",
            adults: search.adults || 1,
            children: search.children || 0,
            infants: search.infants || 0,
            class: cabinClassParam(search.cabin || "Economy"),
          },
        })
        .then(({ data }) => {
          if (cancelled) return;
          const list = Array.isArray(data.flights) ? data.flights : [];
          const legTraceId = data.traceId || null;
          setMultiLegFlights((prev) => {
            const next = [...prev];
            next[idx] = list;
            return next;
          });
          setMultiLegTraceIds((prev) => {
            const next = [...prev];
            next[idx] = legTraceId;
            return next;
          });
          setMultiLegStatus((prev) => {
            const next = [...prev];
            next[idx] = list.length ? "success" : "empty";
            return next;
          });
          if (list.length) {
            const cheapest = list
              .map(mapApiFlight)
              .reduce((a, b) => (b.price < a.price ? b : a));
            setMultiLegPicks((prev) => {
              if (prev[idx]) return prev;
              const next = [...prev];
              next[idx] = { flight: { ...cheapest, traceId: legTraceId }, fare: fareOptions[0] };
              return next;
            });
          }
        })
        .catch(() => {
          if (cancelled) return;
          setMultiLegStatus((prev) => {
            const next = [...prev];
            next[idx] = "error";
            return next;
          });
        });
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- multiLegs is derived from `search` via useMemo, re-running on its content is what we want
  }, [isMultiCity, JSON.stringify(multiLegs), user?.id]);

  // Auto-prefetch real fares for every result once the search completes, so
  // the "N fares" badge is populated without waiting for a click. Runs a
  // small worker pool (4 at a time) instead of firing all requests at once —
  // a page of 20-30 flights would otherwise mean 20-30 simultaneous GDS
  // calls. Already-cached flights (e.g. reused across a filter change) are
  // skipped.
  useEffect(() => {
    const allFlights = apiFlights.concat(apiReturnFlights);
    if (!traceId || !allFlights.length) return;

    let cancelled = false;
    const queue = allFlights.filter((f) => fareCache[f.id] === undefined);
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
  }, [apiFlights, apiReturnFlights, traceId]);

  const isRoundTrip = search.tripType === "round";

  // Round trip: auto-pick the cheapest flight for each leg the moment its
  // list loads, so the trip is bookable with zero taps — View Fares only
  // needs to be opened when the traveller wants to change the default.
  useEffect(() => {
    if (!isRoundTrip || !apiFlights.length) return;
    setOutboundPick((prev) => {
      if (prev) return prev;
      const cheapest = apiFlights
        .map(mapApiFlight)
        .reduce((a, b) => (b.price < a.price ? b : a));
      return { flight: { ...cheapest, traceId }, fare: fareOptions[0] };
    });
  }, [isRoundTrip, apiFlights, traceId]);

  useEffect(() => {
    if (!isRoundTrip || !apiReturnFlights.length) return;
    setReturnPick((prev) => {
      if (prev) return prev;
      const cheapest = apiReturnFlights
        .map(mapApiFlight)
        .reduce((a, b) => (b.price < a.price ? b : a));
      return { flight: { ...cheapest, traceId }, fare: fareOptions[0] };
    });
  }, [isRoundTrip, apiReturnFlights, traceId]);

  // Round trip: swap which already-fetched list is shown based on which leg
  // is currently being picked — no second network call. Multi-city swaps
  // between its N independent per-sector lists the same way, keyed by
  // activeLegIndex instead of legStage — everything downstream (filters,
  // sort, empty states) is shared as-is since it only ever looks at
  // `activeFlights`/`isLoading`.
  const sourceFlights = useMemo(
    () =>
      isMultiCity
        ? multiLegFlights[activeLegIndex] || []
        : legStage === "return"
          ? apiReturnFlights
          : apiFlights,
    [isMultiCity, multiLegFlights, activeLegIndex, legStage, apiReturnFlights, apiFlights],
  );
  const activeFlights = useMemo(() => sourceFlights.map(mapApiFlight), [sourceFlights]);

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

  // Shared by the single active-leg list (mobile/one-way) and both desktop
  // round-trip columns, so the sidebar filters behave identically everywhere.
  const filterAndSortFlights = (list) => {
    let out = list.filter(
      (f) =>
        f.price <= maxPrice &&
        (!stopFilters.length ||
          stopFilters.some((filter) =>
            filter === "multi" ? f.stops >= 3 : f.stops === Number(filter),
          )) &&
        (!airlineFilter.length || airlineFilter.includes(f.airline)),
    );
    if (sort === "Departure")
      out = [...out].sort((a, b) => toMinutes(a.depart) - toMinutes(b.depart));
    if (sort === "Cheapest") out = [...out].sort((a, b) => a.price - b.price);
    if (sort === "Fastest")
      out = [...out].sort((a, b) => parseInt(a.duration) - parseInt(b.duration));
    return out;
  };

  const shown = useMemo(
    () => filterAndSortFlights(activeFlights),
    [activeFlights, sort, airlineFilter, stopFilters, maxPrice],
  );

  // Desktop round trip: both legs' full lists, independent of legStage, so
  // departure and return can be shown side by side at the same time.
  const outboundFlightsAll = useMemo(() => apiFlights.map(mapApiFlight), [apiFlights]);
  const returnFlightsAll = useMemo(() => apiReturnFlights.map(mapApiFlight), [apiReturnFlights]);
  const shownOutbound = useMemo(
    () => filterAndSortFlights(outboundFlightsAll),
    [outboundFlightsAll, sort, airlineFilter, stopFilters, maxPrice],
  );
  const shownReturn = useMemo(
    () => filterAndSortFlights(returnFlightsAll),
    [returnFlightsAll, sort, airlineFilter, stopFilters, maxPrice],
  );
  const toggleStop = (stop) =>
    setStopFilters((v) =>
      v.includes(stop) ? v.filter((x) => x !== stop) : [...v, stop],
    );
  const toggleAirline = (a) =>
    setAirlineFilter((v) =>
      v.includes(a) ? v.filter((x) => x !== a) : [...v, a],
    );
  // Filters are collected against whichever leg is currently shown — carrying
  // an outbound-only filter into the return list could silently hide every
  // return result, so clear them whenever the shown list swaps.
  const resetFiltersForLegSwitch = () => {
    setAirlineFilter([]);
    setStopFilters([]);
    setMaxPrice(7000);
  };

  const chooseFare = () => {
    // traceId rides along on the flight object so the seat-selection step
    // can call /flights/ssr for this exact result without Results.jsx
    // needing to stay mounted. Multi-city has a distinct traceId per leg
    // (N independent searches) rather than the single shared one.
    const activeTraceId = isMultiCity ? multiLegTraceIds[activeLegIndex] : traceId;
    // The real fare-family bundle the traveller picked in FareDrawer (see
    // fareCache, populated from GET /flights/fares) — falls back to the
    // bundled mock tiers only when there's no live search context at all,
    // same fallback FareDrawer.jsx itself uses.
    const liveFares = activeFlight ? fareCache[activeFlight.id] : undefined;
    const liveFareOption = liveFares?.find((f) => f.id === fare);
    const pickedFare = liveFareOption
      ? { ...liveFareOption, extra: liveFareOption.price - activeFlight.price }
      : fareOptions.find((f) => f.id === fare) || fareOptions[0];
    // TBO requires the chosen fare bundle's own ResultIndex (not the base
    // search result's) to flow into FareQuote/Book/Ticket unchanged to
    // actually book that bundle — see travel_backend/app/api/flights/fares/route.ts.
    const pickedFlight = activeFlight
      ? { ...activeFlight, id: liveFareOption ? liveFareOption.id : activeFlight.id, traceId: activeTraceId }
      : activeFlight;

    if (isMultiCity) {
      // Booking flow beyond Results isn't wired for multi-city yet (see the
      // switch bar's Continue button) — this just replaces this leg's pick,
      // same as picking a compact row directly would, then auto-advances to
      // the next leg (mirrors round trip's outbound -> return advance).
      setMultiLegPicks((prev) => {
        const next = [...prev];
        next[activeLegIndex] = { flight: pickedFlight, fare: pickedFare };
        return next;
      });
      setActiveFlight(null);
      setFare("flex");
      if (activeLegIndex < multiLegs.length - 1) {
        setActiveLegIndex(activeLegIndex + 1);
        resetFiltersForLegSwitch();
      }
      return;
    }

    if (isRoundTrip && legStage === "outbound") {
      setOutboundPick({ flight: pickedFlight, fare: pickedFare });
      setActiveFlight(null);
      setFare("flex");
      setLegStage("return");
      resetFiltersForLegSwitch();
      return;
    }

    // chooseFlight (not setBooking) so picking a different flight resets any
    // passenger/contact/seat data left over from a previous flight attempt —
    // see bookingRoutes.jsx.
    if (isRoundTrip && legStage === "return") {
      setReturnPick({ flight: pickedFlight, fare: pickedFare });
      setActiveFlight(null);
      if (outboundPick) {
        chooseFlight(outboundPick.flight, outboundPick.fare, pickedFlight, pickedFare);
        navigate("/review");
      }
      return;
    }

    chooseFlight(pickedFlight, pickedFare);
    navigate("/review");
  };

  // The mobile leg-switch bar's Continue button — both legs already default
  // to their cheapest flight (see the two effects above), so this works even
  // if the traveller never opened View Fares at all.
  const continueRoundTrip = () => {
    if (!outboundPick || !returnPick) return;
    chooseFlight(outboundPick.flight, outboundPick.fare, returnPick.flight, returnPick.fare);
    navigate("/review");
  };

  const backToOutbound = () => {
    setLegStage("outbound");
    setActiveFlight(null);
    setFare("flex");
    resetFiltersForLegSwitch();
  };

  // Lets the mobile leg-switch bar jump to either leg's list at any time —
  // not gated behind finishing the other leg first, since both already have
  // a default (or explicit) pick.
  const switchLeg = (stage) => {
    if (stage === legStage) return;
    setLegStage(stage);
    setActiveFlight(null);
    setFare("flex");
    resetFiltersForLegSwitch();
  };

  // Multi-city equivalents — clicking a card directly picks it for whichever
  // sector is active (no need to go through View Fares), and the switch bar
  // can jump to any sector at any time since every sector already has a
  // default pick once its search resolves.
  const selectMultiLegFlight = (idx, f) => {
    setMultiLegPicks((prev) => {
      const next = [...prev];
      next[idx] = { flight: { ...f, traceId: multiLegTraceIds[idx] }, fare: fareOptions[0] };
      return next;
    });
    // Picking a flight for this leg moves straight on to the next one, so
    // the traveller works through the sectors in order instead of having to
    // tap the switch bar themselves each time.
    if (idx === activeLegIndex && idx < multiLegs.length - 1) {
      setActiveLegIndex(idx + 1);
      resetFiltersForLegSwitch();
    }
  };
  const switchMultiLeg = (idx) => {
    if (idx === activeLegIndex) return;
    setActiveLegIndex(idx);
    setActiveFlight(null);
    setFare("flex");
    resetFiltersForLegSwitch();
  };
  const handleFaresLoaded = (flightId, fares) => {
    setFareCache((prev) => (prev[flightId] !== undefined ? prev : { ...prev, [flightId]: fares }));
  };
  const activeMultiLeg = multiLegs[activeLegIndex];
  const legFrom = isMultiCity
    ? activeMultiLeg?.from
    : legStage === "return"
      ? search.to
      : search.from;
  const legTo = isMultiCity
    ? activeMultiLeg?.to
    : legStage === "return"
      ? search.from
      : search.to;
  const originCity = cities.find((c) => c.code === legFrom)?.city || legFrom;
  const isLoading = isMultiCity
    ? multiLegStatus[activeLegIndex] === "loading"
    : searchStatus === "loading";

  // The <FlightCard> prop shape, factored out so both the single active-leg
  // list and the desktop round-trip columns' expanded cards build it the
  // same way — fromCode/toCode are passed explicitly since the columns need
  // each leg's own airports regardless of which one legStage points to.
  const buildFlightCardFlight = (f, fromCode, toCode) => {
    const flightNumber = f.flightNumber ?? f.id;
    const airlineCode = f.code ?? f.airline?.slice(0, 2).toUpperCase();
    // `cities` only covers the routes this app's search bar suggests (real
    // IATA code -> city name pairs) — any other airport code falls back to
    // showing the code itself rather than guessing a city name.
    const cityNameOf = (code) => cities.find((c) => c.code === code)?.city || code;
    // Real per-fare data from the same live /flights/fares prefetch that
    // backs the "N fares" badge (fareCache) — cheapest bundle stands in for
    // the card-level summary since no fare has been picked yet. Left
    // null/false (never guessed) until that prefetch resolves.
    const cheapestFare = fareCache[f.id]?.[0];
    return {
      id: f.id,
      badgeLabel: f.tag,
      seatsLeft: f.seats,
      // Populated automatically once the prefetch (or a prior "View Fares"
      // open) has resolved for this flight — badge stays hidden until the
      // real count is known.
      fareCount: fareCache[f.id]?.length,
      airline: {
        name: f.airline,
        flightNumber,
        code: airlineCode,
        colorKey: f.airline.toLowerCase(),
      },
      departure: {
        time: f.depart,
        airportCode: f.from || fromCode,
        terminal: f.depTerminal,
        city: cityNameOf(f.from || fromCode),
      },
      arrival: {
        time: f.arrive,
        airportCode: f.to || toCode,
        terminal: f.arrTerminal,
        city: cityNameOf(f.to || toCode),
      },
      durationLabel: f.duration,
      stopLabel: stopLabel(f.stops),
      stopDetails: f.stopDetails,
      price: f.price,
      checkinBaggage: cheapestFare?.baggage || null,
      mealAvailable: cheapestFare ? !!cheapestFare.meal : null,
      cabinClassLabel: search.cabin || "Economy",
      baggageIncluded: !!cheapestFare?.baggage,
      freeCancellation: !!cheapestFare?.refundable,
    };
  };

  // Shared between the always-visible desktop sidebar and the mobile
  // "Filters" drawer below, so the two never drift out of sync.
  const filterContent = (
    <>
      <div className="sb-filter-head">
        <h3>Filters</h3>
        <button
          onClick={() => {
            setAirlineFilter([]);
            setStopFilters([]);
            setMaxPrice(7000);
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
    </>
  );

  return (
    <div className="sb-app-bg">
      <Header disableScrollFixed />
        <div className="sb-modify-wrap">
          <FlightSearchBar initialSearch={search} onSearch={setSearch} compact />
        </div>
      {searchNotice && (
        <div className={`sb-search-notice sb-search-notice--${searchNotice.type}`}>
          <i className="bi bi-info-circle" />
          <span>{searchNotice.message}</span>
        </div>
      )}
      {isRoundTrip && legStage === "return" && outboundPick && (
        <div className="sb-search-notice sb-search-notice--empty">
          <i className="bi bi-check-circle" />
          <span>
            Outbound selected: {outboundPick.flight.airline} {outboundPick.flight.flightNumber} ·{" "}
            {money(outboundPick.flight.price)}
          </span>
          <button type="button" className="sb-your-flight-icon" onClick={backToOutbound}>
            Change
          </button>
        </div>
      )}
      <main className="sb-results-layout">
        <aside className="sb-filters">{filterContent}</aside>
        <section className="sb-flight-results">
          <div className="sb-result-head">
            <div className="sb-sort">
              Sort by{" "}
              {["Departure", "Cheapest", "Fastest"].map((s) => (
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
          {/* Mobile/tablet (<=900px): single active-leg list, driven by
              legStage + the fixed bottom switch bar below. Always the only
              layout for a one-way search. */}
          <div className={`sb-roundtrip-mobile-list ${isRoundTrip ? "sb-roundtrip-mobile-only" : ""}`}>
            {isLoading ? (
              <div className="sb-flight-skeletons" aria-live="polite" aria-busy="true">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : activeFlights.length === 0 ? (
              <div className="sb-empty">
                <i
                  className={`bi ${
                    !isMultiCity && searchNotice?.type === "auth" ? "bi-shield-lock" : "bi-search"
                  }`}
                />
                <h3>
                  {!isMultiCity && searchNotice?.type === "auth"
                    ? "Sign in to search flights"
                    : "No flights found"}
                </h3>
                <p>
                  {isMultiCity
                    ? multiLegStatus[activeLegIndex] === "error"
                      ? "Couldn't load flights for this leg. Please try again."
                      : "No flights found for this leg's route and date."
                    : searchNotice?.message || "Try a different date or route."}
                </p>
              </div>
            ) : shown.length ? (
              shown.map((f) =>
                isMultiCity ? (
                  <div
                    key={f.id}
                    className={`sb-roundtrip-card-wrap ${
                      multiLegPicks[activeLegIndex]?.flight.id === f.id ? "selected" : ""
                    }`}
                    onClick={() => selectMultiLegFlight(activeLegIndex, f)}
                  >
                    <FlightCard
                      flight={buildFlightCardFlight(f, legFrom, legTo)}
                      onViewFares={() => setActiveFlight(f)}
                    />
                  </div>
                ) : (
                  <FlightCard
                    key={f.id}
                    flight={buildFlightCardFlight(f, legFrom, legTo)}
                    onViewFares={() => setActiveFlight(f)}
                  />
                ),
              )
            ) : (
              <div className="sb-empty">
                <i className="bi bi-funnel" />
                <h3>No flights match these filters</h3>
                <p>Try raising the price limit or clearing a filter.</p>
              </div>
            )}
          </div>

          {/* Desktop (>900px) round trip only: departure and return shown
              side by side, both showing full cards for every option — the
              focused leg (whichever the traveller last touched) takes 80%
              of the width, the other 20%, and clicking anywhere in the
              other column swaps the focus. */}
          {isRoundTrip && (
            <div className={`sb-roundtrip-desktop-columns sb-roundtrip-focus-${focusedLeg}`}>
              <RoundTripColumn
                variant="departure"
                isFocused={focusedLeg === "outbound"}
                isLoading={isLoading}
                rawList={outboundFlightsAll}
                shownList={shownOutbound}
                pick={outboundPick}
                onSelectFlight={(f) => {
                  setOutboundPick({ flight: { ...f, traceId }, fare: fareOptions[0] });
                  setFocusedLeg("outbound");
                }}
                onViewFares={(f) => {
                  setLegStage("outbound");
                  setActiveFlight(f);
                  setFocusedLeg("outbound");
                }}
                buildFlightCardFlight={buildFlightCardFlight}
                fromCode={search.from}
                toCode={search.to}
              />
              <RoundTripColumn
                variant="return"
                isFocused={focusedLeg === "return"}
                isLoading={isLoading}
                rawList={returnFlightsAll}
                shownList={shownReturn}
                pick={returnPick}
                onSelectFlight={(f) => {
                  setReturnPick({ flight: { ...f, traceId }, fare: fareOptions[0] });
                  setFocusedLeg("return");
                }}
                onViewFares={(f) => {
                  setLegStage("return");
                  setActiveFlight(f);
                  setFocusedLeg("return");
                }}
                buildFlightCardFlight={buildFlightCardFlight}
                fromCode={search.to}
                toCode={search.from}
              />
            </div>
          )}
        </section>
      </main>

      {isRoundTrip && (outboundPick || returnPick) && (
        <div className="sb-leg-switch-bar">
          <button
            type="button"
            className={`sb-leg-switch-option ${legStage === "outbound" ? "active" : ""}`}
            onClick={() => switchLeg("outbound")}
          >
            <span className="sb-leg-switch-radio" aria-hidden="true" />
            <span className="sb-leg-switch-copy">
              <b>Departure</b>
              <small>
                {outboundPick
                  ? `${outboundPick.flight.airline} · ${money(outboundPick.flight.price)}`
                  : "Select a flight"}
              </small>
            </span>
          </button>
          <button
            type="button"
            className={`sb-leg-switch-option ${legStage === "return" ? "active" : ""}`}
            onClick={() => switchLeg("return")}
          >
            <span className="sb-leg-switch-radio" aria-hidden="true" />
            <span className="sb-leg-switch-copy">
              <b>Return</b>
              <small>
                {returnPick
                  ? `${returnPick.flight.airline} · ${money(returnPick.flight.price)}`
                  : "Select a flight"}
              </small>
            </span>
          </button>
          <button
            type="button"
            className="sb-primary sb-leg-switch-continue"
            disabled={!outboundPick || !returnPick}
            onClick={continueRoundTrip}
          >
            Continue
          </button>
        </div>
      )}

      {/* Multi-city: same fixed switch-bar pattern as round trip's mobile
          bar, generalized to N legs — but always visible (desktop and
          responsive both), since a multi-city list can't fit a two-column
          layout the way a 2-leg round trip can. */}
      {isMultiCity && multiLegs.length > 0 && (
        <div className="sb-multi-switch-bar">
          <div className="sb-multi-switch-legs">
            {multiLegs.map((leg, idx) => {
              const pick = multiLegPicks[idx];
              return (
                <button
                  key={leg.id}
                  type="button"
                  className={`sb-leg-switch-option ${activeLegIndex === idx ? "active" : ""}`}
                  onClick={() => switchMultiLeg(idx)}
                >
                  <span className="sb-leg-switch-radio" aria-hidden="true" />
                  <span className="sb-leg-switch-copy">
                    <b>
                      Leg {idx + 1}: {leg.from} → {leg.to}
                    </b>
                    <small>
                      {pick
                        ? `${pick.flight.airline} · ${money(pick.flight.price)}`
                        : multiLegStatus[idx] === "loading"
                          ? "Searching…"
                          : multiLegStatus[idx] === "error"
                            ? "Couldn't load"
                            : "Select a flight"}
                    </small>
                  </span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="sb-primary sb-leg-switch-continue"
            disabled
            title="Multi-city checkout isn't available yet"
          >
            {multiLegPicks.every(Boolean) ? "Checkout coming soon" : "Select all legs"}
          </button>
        </div>
      )}

      {showMobileFilters && (
        <div
          className="sb-modal-backdrop sb-filter-backdrop"
          onMouseDown={() => setShowMobileFilters(false)}
        >
          <div
            className="sb-filter-drawer"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="sb-modal-head">
              <h2>Filters</h2>
              <button
                onClick={() => setShowMobileFilters(false)}
                aria-label="Close"
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>
            <div className="sb-filter-drawer-body">{filterContent}</div>
            <div className="sb-filter-drawer-foot">
              <button className="sb-primary" onClick={() => setShowMobileFilters(false)}>
                Show {shown.length} flight{shown.length === 1 ? "" : "s"}
              </button>
            </div>
          </div>
        </div>
      )}

      <InternalLinkSection title={popularRoutes.title} description={popularRoutes.description}>
        <PopularRoutes routes={popularRoutes.links} ariaLabel={popularRoutes.title} />
      </InternalLinkSection>

      {/* The multi-city bar is fixed at every width (unlike the round-trip
          one, which is mobile-only and already has room reserved for it via
          the max-width:900px padding-bottom on .sb-results-layout) — this
          reserves the same space on desktop too, so it never covers the
          links section above. */}
      {isMultiCity && multiLegs.length > 0 && <div className="sb-multi-switch-spacer" />}

      <FareDrawer
        // Remounts fresh on every flight switch (and on a leg switch) so the
        // previous flight's fares/loading state can never flash before the
        // new fetch resolves.
        key={`${isMultiCity ? activeLegIndex : legStage}-${activeFlight?.id ?? "none"}`}
        flight={activeFlight}
        selectedFare={fare}
        setSelectedFare={setFare}
        onClose={() => setActiveFlight(null)}
        onContinue={chooseFare}
        travellers={search.adults}
        from={activeFlight?.from || legFrom}
        to={activeFlight?.to || legTo}
        traceId={isMultiCity ? multiLegTraceIds[activeLegIndex] : traceId}
        cachedFares={activeFlight ? fareCache[activeFlight.id] : undefined}
        onFaresLoaded={handleFaresLoaded}
        legLabel={isMultiCity ? `LEG ${activeLegIndex + 1}` : legStage === "return" ? "RETURN" : "ONWARD"}
      />
    </div>
  );
}
