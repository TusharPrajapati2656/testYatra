import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { cities, airlines, flights, fareOptions, money, stopLabel, dateLabel } from "../../shared/bookingData";
import Header from "../Header/Header";
import SearchForm from "../SearchForm/SearchForm";
import FlightLogo from "../FlightLogo/FlightLogo";
import FareDrawer from "../FareDrawer/FareDrawer";
import "./Results.css";

export default function Results({ search, setSearch, booking, setBooking }) {
  const navigate = useNavigate();
  const [modify, setModify] = useState(true);
  const [sort, setSort] = useState("recommended");
  const [airlineFilter, setAirlineFilter] = useState([]);
  const [stopFilters, setStopFilters] = useState([]);
  const [maxPrice, setMaxPrice] = useState(7000);
  const [activeFlight, setActiveFlight] = useState(null);
  const [fare, setFare] = useState("flex");
  const shown = useMemo(() => {
    let list = flights.filter(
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
  }, [sort, airlineFilter, stopFilters, maxPrice]);
  const toggleStop = (stop) =>
    setStopFilters((v) =>
      v.includes(stop) ? v.filter((x) => x !== stop) : [...v, stop],
    );
  const toggleAirline = (a) =>
    setAirlineFilter((v) =>
      v.includes(a) ? v.filter((x) => x !== a) : [...v, a],
    );
  const chooseFare = () => {
    setBooking({
      ...booking,
      flight: activeFlight,
      fare: fareOptions.find((f) => f.id === fare),
    });
    navigate("/review");
  };
  return (
    <div className="sb-app-bg">
      {/* <Header /> */}
      <Header />
        {/* <div className="sb-results-top">
          <button className="sb-outline" onClick={() => setModify(!modify)}>
            <i className="bi bi-pencil" /> Modify search
          </button>
        </div> */}
      {modify && (
        <div className="sb-modify-wrap">
          <SearchForm
            value={search}
            onChange={setSearch}
            compact
            onSubmit={() => setModify(false)  }
          />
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
              max="7000"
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
                {cities.find((c) => c.code === search.from)?.city}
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
          {shown.length ? (
            shown.map((f) => (
              <article className="sb-flight-card" key={f.id}>
                <div className="sb-flight-tag">{f.tag}</div>
                <div className="sb-flight-main">
                  <FlightLogo flight={f} />
                  <div className="sb-route-time">
                    <div>
                      <b>{f.depart}</b>
                      <small>
                        {search.from} · {f.depTerminal}
                      </small>
                    </div>
                    <div className="sb-duration">
                      <small>{f.duration}</small>
                      <span>
                        <i className="bi bi-airplane-fill" />
                      </span>
                      <small>{stopLabel(f.stops)}</small>
                    </div>
                    <div>
                      <b>{f.arrive}</b>
                      <small>
                        {search.to} · {f.arrTerminal}
                      </small>
                    </div>
                  </div>
                  <div className="sb-flight-price">
                    <small>per adult</small>
                    <b>{money(f.price)}</b>
                    <span>{f.seats} seats left</span>
                  </div>
                  <button
                    className="sb-primary"
                    onClick={() => setActiveFlight(f)}
                  >
                    View fares
                  </button>
                </div>
                <div className="sb-card-foot">
                  <span>
                    <i className="bi bi-suitcase2" /> 15 kg check-in
                  </span>
                  <span>
                    <i className="bi bi-cup-hot" /> Meal available
                  </span>
                  <button>
                    Flight details <i className="bi bi-chevron-down" />
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="sb-empty">
              <i className="bi bi-search" />
              <h3>No flights match these filters</h3>
              <p>Try raising the price limit or clearing a filter.</p>
            </div>
          )}
        </section>
      </main>
      <FareDrawer
        flight={activeFlight}
        selectedFare={fare}
        setSelectedFare={setFare}
        onClose={() => setActiveFlight(null)}
        onContinue={chooseFare}
        travellers={search.adults}
        from={search.from}
        to={search.to}
      />
    </div>
  );
}
