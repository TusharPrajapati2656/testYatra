import { useEffect, useMemo, useState } from "react";
import api from "../../../services/api";
import { useNavigate } from "react-router-dom";
import {
  cities,
  airlines,
  fareOptions,
  money,
  stopLabel,
} from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import SearchForm from "../SearchForm/SearchForm";
import FareDrawer from "../FareDrawer/FareDrawer";
import FlightCard from "../../../components/components/FlightCard";
import InternalLinkSection from "../../../components/common/InternalLinks/InternalLinkSection";
import PopularRoutes from "../../../components/common/PopularRoutes/PopularRoutes";
import { useInternalLinks } from "../../../hooks/useInternalLinks";
import { INTERNAL_LINK_SECTIONS } from "../../../constants/internalLinkSections";
import SkeletonCard from "../../../components/common/Skelleton/SkeletonCard";
import "./Results.css";

export default function Results({ search, setSearch, booking, setBooking }) {
  const navigate = useNavigate();

  // Active query parameters used specifically for fetching API data
  const [activeQuery, setActiveQuery] = useState(search);

  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [sort, setSort] = useState("recommended");
  const [airlineFilter, setAirlineFilter] = useState([]);
  const [stopFilters, setStopFilters] = useState([]);
  const [maxPrice, setMaxPrice] = useState(50000);
  const [activeFlight, setActiveFlight] = useState(null);
  const [fare, setFare] = useState("flex");
  const [requestVersion, setRequestVersion] = useState(0);

  // Trigger search when explicit query changes or user retries
  useEffect(() => {
    const controller = new AbortController();
    const tripTypeMap = {
      oneway: "oneway",
      round: "roundtrip",
      multi: "multicity",
    };
    setLoading(true);
    api
      .get("/api/flights/search", {
        params: {
          from: activeQuery.from,
          to: activeQuery.to,
          date: activeQuery.departure,
          tripType: tripTypeMap[activeQuery.tripType] || "oneway",
          returnDate:
            activeQuery.tripType === "round"
              ? activeQuery.returnDate
              : undefined,
          adults: activeQuery.adults,
          children: activeQuery.children,
          infants: activeQuery.infants,
          class: activeQuery.cabin,
          fareType: activeQuery.fareType,
          segmentsJson:
            activeQuery.tripType === "multi"
              ? JSON.stringify(activeQuery.segments || [])
              : undefined,
        },
        signal: controller.signal,
      })
      .then(({ data }) => {
        const traceId = data.traceId || "";
        setFlights(
          (data.flights || data.results || []).map((flight) => ({
            ...flight,
            resultIndex: flight.resultIndex || flight.id,
            returnResultIndex:
              flight.returnResultIndex || flight.returnFlightId,
            traceId: flight.traceId || traceId,
          })),
        );
        setError(null);
      })
      .catch((e) => {
        if (e.name === "CanceledError") return;
        setFlights([]);
        const message =
          e.code === "ECONNABORTED"
            ? "Flight search timed out. Please try again in a moment."
            : e.response?.status === 401
              ? "Please log in before searching for live flights."
              : e.response?.data?.error ||
                "Flight search could not be completed. Please try again.";
        setError(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [activeQuery, requestVersion]);

  const popularRoutes = useInternalLinks(
    INTERNAL_LINK_SECTIONS.FLIGHT_ROUTES,
    { limit: 12 }
  );

  const shown = useMemo(() => {
    let list = flights.filter(
      (f) =>
        f.price <= maxPrice &&
        (!stopFilters.length ||
          stopFilters.some((filter) =>
            filter === "multi" ? f.stops >= 3 : f.stops === Number(filter)
          )) &&
        (!airlineFilter.length || airlineFilter.includes(f.airline))
    );
    if (sort === "cheapest") list.sort((a, b) => a.price - b.price);
    if (sort === "fastest")
      list.sort((a, b) => parseInt(a.duration) - parseInt(b.duration));
    return list;
  }, [flights, sort, airlineFilter, stopFilters, maxPrice]);

  const toggleStop = (stop) =>
    setStopFilters((v) =>
      v.includes(stop) ? v.filter((x) => x !== stop) : [...v, stop]
    );

  const toggleAirline = (a) =>
    setAirlineFilter((v) =>
      v.includes(a) ? v.filter((x) => x !== a) : [...v, a]
    );

  const chooseFare = () => {
    setBooking({
      ...booking,
      flight: {
        ...activeFlight,
        resultIndex: activeFlight.resultIndex || activeFlight.id,
        traceId: activeFlight.traceId || "",
      },
      fare: fareOptions.find((f) => f.id === fare),
    });
    navigate("/review");
  };

  const handleSearchSubmit = (submittedData) => {
    setSearch(submittedData);
    setActiveQuery(submittedData);
  };

  return (
    <div className="sb-app-bg">
      <Header />
      <div className="sb-modify-wrap">
        <SearchForm
          value={search}
          onChange={() => {}}
          onSubmit={handleSearchSubmit}
          compact
        />
      </div>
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
              <small>from ₹4,899</small>
            </label>

            {[
              ["1", "1 stop", "from INR 4,560"],
              ["2", "2 stops", "from INR 4,980"],
              ["multi", "Multi stops", "from INR 4,420"],
            ].map(([id, label, price]) => (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={stopFilters.includes(id)}
                  onChange={() => toggleStop(id)}
                />
                <span>{label}</span>
                <small>{price}</small>
              </label>
            ))}
          </section>
          <section>
            <h4>Airlines</h4>
            {Object.keys(airlines).map((a) => (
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
              min="4500"
              max="50000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
            <div className="sb-price-range">
              <span>₹4,500</span>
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
                {shown.length} flights from{" "}
                {cities.find((c) => c.code === activeQuery.from)?.city}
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

          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <SkeletonCard key={index} hasImage={false} />
            ))
          ) : error ? (
            <ErrorMsg
              message={error}
              onRetry={() => setRequestVersion((value) => value + 1)}
            />
          ) : shown.length ? (
            shown.map((f) => {
              const flightNumber = f.flightNumber ?? f.no ?? f.id;
              const airlineCode =
                f.code ?? f.airline?.slice(0, 2).toUpperCase();

              return (
                <FlightCard
                  key={f.id}
                  flight={{
                    id: f.id,
                    badgeLabel: f.tag,
                    seatsLeft: f.seatsLeft ?? f.seats,
                    airline: {
                      name: f.airline,
                      flightNumber,
                      code: airlineCode,
                      colorKey: (f.airline || "airline").toLowerCase(),
                    },
                    departure: {
                      time: f.departTime ?? f.depart,
                      airportCode: activeQuery.from,
                      terminal: f.depTerminal,
                      city: activeQuery.from,
                    },
                    arrival: {
                      time: f.arrivalTime ?? f.arrive,
                      airportCode: activeQuery.to,
                      terminal: f.arrTerminal,
                      city: activeQuery.to,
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
              <i className="bi bi-search" />
              <h3>No flights match these filters</h3>
              <p>Try raising the price limit or clearing a filter.</p>
            </div>
          )}
        </section>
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
        flight={activeFlight}
        selectedFare={fare}
        setSelectedFare={setFare}
        onClose={() => setActiveFlight(null)}
        onContinue={chooseFare}
        travellers={activeQuery.adults}
        from={activeQuery.from}
        to={activeQuery.to}
      />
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