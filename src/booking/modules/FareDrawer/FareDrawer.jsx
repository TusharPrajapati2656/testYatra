import { useEffect, useRef, useState } from "react";
import { airlines, fareOptions, fareServiceRows, money } from "../../shared/bookingData";
import api from "../../../services/api";
import "./FareDrawer.css";

// Only carousel-scroll once there's more than this many fares to compare —
// matches the modal's default 3-column comparison layout.
const CAROUSEL_THRESHOLD = 3;

function matchFeature(features, regex) {
  return (features || []).find((f) => regex.test(f)) || null;
}

// Builds the same { icon, label, values[] } row shape as the mock
// fareServiceRows, but populated only from fields the live FareOption
// response actually provides (see backend types/flight.ts) — a row is
// dropped entirely if none of the fares have data for it, rather than
// inventing a value.
function buildLiveServiceRows(options) {
  const candidates = [
    {
      icon: "bi-clock-history",
      label: "Cancellation",
      match: (opt) =>
        matchFeature(opt.features, /cancel|refund/i) ||
        (opt.refundable != null ? (opt.refundable ? "Refundable" : "Non-refundable") : null),
    },
    {
      icon: "bi-calendar3",
      label: "Date Change",
      match: (opt) => matchFeature(opt.features, /change/i),
    },
    {
      icon: "bi-grid-3x3-gap-fill",
      label: "Seat Selection",
      match: (opt) => matchFeature(opt.features, /seat/i),
    },
    {
      icon: "bi-suitcase2-fill",
      label: "Checked Bag",
      match: (opt) => opt.baggage || matchFeature(opt.features, /baggage/i),
    },
    {
      icon: "bi-cup-hot-fill",
      label: "Meal",
      match: (opt) =>
        opt.meal != null ? (opt.meal ? "Complimentary" : "Chargeable") : matchFeature(opt.features, /meal/i),
    },
  ];

  return candidates
    .map((def) => ({
      icon: def.icon,
      label: def.label,
      values: options.map((opt) => def.match(opt) || "Not specified"),
    }))
    .filter((row) => row.values.some((v) => v !== "Not specified"));
}

// Render this with `key={flight.id}` from the parent — that forces a clean
// remount (fresh liveFares/fareStatus) on every flight switch instead of
// relying on an effect to reset state after the fact, which is what let the
// previous flight's fares flash on screen for a tick before the new fetch
// resolved.
export default function FareDrawer({
  flight,
  selectedFare,
  setSelectedFare,
  onClose,
  onContinue,
  travellers,
  from,
  to,
  traceId,
  cachedFares,
  onFaresLoaded,
  legLabel = "ONWARD",
}) {
  const [liveFares, setLiveFares] = useState(null);
  const [fareStatus, setFareStatus] = useState("idle"); // idle | loading | ready | unavailable
  const [retryToken, setRetryToken] = useState(0);
  const scrollRef = useRef(null);
  const columnRefs = useRef({});

  // Real fare-family bundles (GET /flights/fares) — the only source of
  // truth now that the results list is live-only (no bundled demo flights).
  // Skips the network call entirely when Results.jsx's auto-prefetch (or an
  // earlier open) already cached this flight's fares.
  useEffect(() => {
    if (!flight || !traceId) {
      setFareStatus("idle");
      return;
    }

    // A cache hit of `[]` means "confirmed unavailable" — bypass it on an
    // explicit retry so "Try again" can actually re-hit the network.
    if (cachedFares !== undefined && retryToken === 0) {
      if (cachedFares.length) {
        setLiveFares(cachedFares);
        setSelectedFare(cachedFares[0].id);
        setFareStatus("ready");
      } else {
        setFareStatus("unavailable");
      }
      return;
    }

    let cancelled = false;
    setFareStatus("loading");
    const flightId = flight.id;

    api
      .get("/flights/fares", { params: { resultIndex: flightId, traceId } })
      .then(({ data }) => {
        if (cancelled) return;
        const fares = Array.isArray(data.fares) ? data.fares : [];
        onFaresLoaded?.(flightId, fares);
        if (fares.length) {
          setLiveFares(fares);
          setSelectedFare(fares[0].id);
          setFareStatus("ready");
        } else {
          setFareStatus("unavailable");
        }
      })
      .catch(() => {
        if (!cancelled) setFareStatus("unavailable");
      });

    return () => {
      cancelled = true;
    };
  }, [flight?.id, traceId, cachedFares, retryToken]);

  if (!flight) return null;

  const hasLiveContext = !!traceId;
  const usingLiveFares = fareStatus === "ready" && !!liveFares?.length;
  const isLoadingFares = hasLiveContext && (fareStatus === "idle" || fareStatus === "loading");
  const fareLoadFailed = hasLiveContext && fareStatus === "unavailable";

  // The bundled 3-tier fareOptions only stand in when there's genuinely no
  // live search context (traceId missing) — never as a stand-in for a real
  // flight's fares while they load or if the fetch fails.
  const options = usingLiveFares
    ? liveFares.map((f) => ({
        id: f.id,
        name: f.name,
        price: f.price,
        baggage: f.baggage,
        cabinBaggage: f.cabinBaggage,
        meal: f.meal,
        refundable: f.refundable,
        features: f.features || [],
      }))
    : hasLiveContext
      ? []
      : fareOptions.map((f) => ({ ...f, price: flight.price + f.extra }));

  const rows = usingLiveFares ? buildLiveServiceRows(options) : fareServiceRows;

  const selectedIndex = Math.max(0, options.findIndex((o) => o.id === selectedFare));
  const activeOption = options[selectedIndex] || null;
  const total = activeOption ? activeOption.price * travellers : 0;

  const showCarousel = options.length > CAROUSEL_THRESHOLD;

  const scrollToOption = (id) => {
    columnRefs.current[id]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  const selectFare = (id) => {
    setSelectedFare(id);
    scrollToOption(id);
  };

  const scrollByStep = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 300, behavior: "smooth" });
  };

  // Mock flights don't carry an airline/flight-number code; live ones do.
  const airlineCode =
    flight.code || airlines[flight.airline]?.code || flight.airline?.slice(0, 2).toUpperCase();
  const flightNo = flight.no || flight.flightNumber || "";

  return (
    <div className="sb-modal-backdrop" onMouseDown={onClose}>
      <div className="sb-fare-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="sb-modal-head">
          <h2>Fare Options</h2>
          <button onClick={onClose} aria-label="Close">
            <i className="bi bi-x-lg" />
          </button>
        </div>
        <div className="sb-fare-flight-strip">
          <b>{legLabel}</b>
          <span className="sb-fare-airline-mark">{airlineCode}</span>
          <strong>
            {flightNo} &nbsp; {from} → {to} &nbsp; {flight.depart} -{" "}
            {flight.arrive}
          </strong>
        </div>
        {showCarousel && (
          <div className="sb-fare-carousel-nav d-flex justify-content-around">
            <button
              type="button"
              className="sb-fare-carousel-arrow"
              onClick={() => scrollByStep(-1)}
              aria-label="Scroll fares left"
            >
              <i className="bi bi-chevron-left" />
            </button>
            <div className="sb-fare-carousel-dots">
              {options.map((option) => (
                <span
                  key={option.id}
                  className={`sb-fare-carousel-dot ${selectedFare === option.id ? "active" : ""}`}
                  onClick={() => selectFare(option.id)}
                  role="button"
                  aria-label={`Show ${option.name} fare`}
                />
              ))}
            </div>
            <button
              type="button"
              className="sb-fare-carousel-arrow"
              onClick={() => scrollByStep(1)}
              aria-label="Scroll fares right"
            >
              <i className="bi bi-chevron-right" />
            </button>
          </div>
        )}

        {isLoadingFares ? (
          <div className="sb-empty sb-fare-status">
            <span className="sb-search-spinner" aria-hidden="true" />
            <h3>Fetching live fares…</h3>
            <p>Getting real-time fare options from the airline.</p>
          </div>
        ) : fareLoadFailed ? (
          <div className="sb-empty sb-fare-status">
            <i className="bi bi-exclamation-circle" />
            <h3>Couldn't load fares</h3>
            <p>The airline didn't return fare details for this flight.</p>
            <button type="button" className="sb-primary" onClick={() => setRetryToken((t) => t + 1)}>
              Try again
            </button>
          </div>
        ) : (
          <div className="sb-fare-scroll" ref={scrollRef}>
            <div
              className="sb-fare-compare"
              style={{ gridTemplateColumns: `17.5rem repeat(${options.length}, minmax(21rem, 1fr))` }}
            >
              <div className="sb-service-title">Services</div>
              {options.map((option, index) => (
                <button
                  key={option.id}
                  ref={(el) => (columnRefs.current[option.id] = el)}
                  className={`sb-fare-column-head ${selectedIndex === index ? "selected" : ""}`}
                  onClick={() => selectFare(option.id)}
                >
                  <i className={`bi ${selectedIndex === index ? "bi-record-circle-fill" : "bi-circle"}`} />
                  <span>
                    <strong>{money(option.price)}</strong>
                    <small>{option.name}</small>
                  </span>
                </button>
              ))}

              {rows.map((row) => (
                <div
                  className="sb-fare-row"
                  key={row.label}
                  style={{ gridTemplateColumns: `17.5rem repeat(${options.length}, minmax(21rem, 1fr))` }}
                >
                  <div className="sb-service-label">
                    <i className={`bi ${row.icon}`} />
                    <span>
                      <b>{row.label}</b>
                      {row.note && <small>{row.note}</small>}
                    </span>
                  </div>
                  {options.map((option, index) => (
                    <button
                      key={option.id}
                      className={`sb-fare-cell ${selectedIndex === index ? "selected" : ""}`}
                      onClick={() => selectFare(option.id)}
                    >
                      {row.values[index].split("|").map((line) => (
                        <span key={line}>{line}</span>
                      ))}
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <p className="sb-fare-important">
              <b>Important:</b>{" "}
              {usingLiveFares
                ? "Live fare and inclusions from the airline — reconfirmed at booking."
                : "Details are based on information provided by the airline. Fees apply per traveller and exclude the service fee."}
            </p>
          </div>
        )}

        <div className="sb-modal-foot">
          <span>
            {activeOption ? (
              <>
                <b>{money(total)}</b> /{" "}
                {travellers > 1 ? `${travellers} adults` : "adult"}
              </>
            ) : (
              <b>—</b>
            )}
          </span>
          <button className="sb-primary" onClick={onContinue} disabled={!activeOption}>
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}
