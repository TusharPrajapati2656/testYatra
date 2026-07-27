import { useState, useEffect, useMemo } from "react";
import api from "../../../services/api";
import { airlines, fareOptions, fareServiceRows, money } from "../../shared/bookingData";
import "./FareDrawer.css";

export default function FareDrawer({
  flight,
  selectedFare,
  setSelectedFare,
  onClose,
  onContinue,
  travellers = 1,
  from,
  to,
}) {
  const [loadingFares, setLoadingFares] = useState(false);
  const [apiFares, setApiFares] = useState(null);

  useEffect(() => {
    let isMounted = true;
    if (!flight) return;

    const resultIndex = flight.resultIndex || flight.id;
    const traceId = flight.traceId || "";

    if (resultIndex) {
      setLoadingFares(true);
      api
        .get("/api/flights/fares", {
          params: { resultIndex, traceId },
        })
        .then(({ data }) => {
          if (!isMounted) return;
          if (data && Array.isArray(data.fares) && data.fares.length > 0) {
            setApiFares(data.fares);
            if (!data.fares.some((f) => f.id === selectedFare)) {
              setSelectedFare(data.fares[0].id);
            }
          } else {
            setApiFares(null);
          }
        })
        .catch((err) => {
          if (!isMounted) return;
          setApiFares(null);
        })
        .finally(() => {
          if (isMounted) setLoadingFares(false);
        });
    }

    return () => {
      isMounted = false;
    };
  }, [flight]);

  const effectiveFares = useMemo(() => {
    if (apiFares && apiFares.length > 0) {
      return apiFares.map((f) => ({
        id: f.id,
        name: f.name || "Fare Option",
        price: Number(f.price || 0),
        extra: Number(f.price || 0) - (flight?.price || 0),
        baggage: f.baggage || "15 kg",
        meal: !!f.meal,
        refundable: !!f.refundable,
        features: Array.isArray(f.features) ? f.features : [],
      }));
    }

    return fareOptions.map((fare) => ({
      id: fare.id,
      name: fare.name,
      price: (flight?.price || 0) + fare.extra,
      extra: fare.extra,
      baggage: fare.perks?.[0] || "15 kg",
      meal: fare.id === "comfort",
      refundable: fare.id !== "value",
      features: fare.perks || [],
    }));
  }, [apiFares, flight?.price]);

  const fareRows = useMemo(() => {
    if (apiFares && apiFares.length > 0) {
      return [
        {
          icon: "bi-bag-check",
          label: "Baggage",
          note: "Per passenger",
          values: effectiveFares.map((f) => [f.baggage || "15 kg Check-in", "7 kg Cabin"]),
        },
        {
          icon: "bi-cup-hot",
          label: "Meals & Drinks",
          note: "In-flight service",
          values: effectiveFares.map((f) => [f.meal ? "Meal Included" : "Chargeable / Not included"]),
        },
        {
          icon: "bi-clock-history",
          label: "Refund Policy",
          note: "Cancellation rules",
          values: effectiveFares.map((f) => [f.refundable ? "Refundable" : "Non-Refundable"]),
        },
        {
          icon: "bi-shield-check",
          label: "Included Perks",
          note: "Package features",
          values: effectiveFares.map((f) =>
            f.features.length > 0 ? f.features : [f.name]
          ),
        },
      ];
    }

    return fareServiceRows.map((row) => ({
      icon: row.icon,
      label: row.label,
      note: row.note,
      values: row.values.map((v) => v.split("|")),
    }));
  }, [apiFares, effectiveFares]);

  if (!flight) return null;

  const currentFareObj =
    effectiveFares.find((f) => f.id === selectedFare) || effectiveFares[0];

  const total = (currentFareObj ? currentFareObj.price : flight.price || 0) * (travellers || 1);

  const airlineCode =
    airlines[flight.airline]?.code ||
    flight.code ||
    flight.airline?.slice(0, 2).toUpperCase() ||
    "FL";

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
          <b>ONWARD</b>
          <span className="sb-fare-airline-mark">{airlineCode}</span>
          <strong>
            {flight.no || flight.flightNumber || ""} &nbsp; {from} → {to} &nbsp;{" "}
            {flight.depart || flight.departTime || ""} -{" "}
            {flight.arrive || flight.arrivalTime || ""}
          </strong>
        </div>

        <div className="sb-fare-scroll">
          <div className="sb-fare-compare">
            <div className="sb-service-title">Services</div>

            {loadingFares ? (
              <div
                className="sb-fare-loading"
                style={{
                  gridColumn: "2 / -1",
                  padding: "20px 10px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  color: "#555",
                }}
              >
                <span className="sb-spinner" />
                <span>Fetching live fare options from API...</span>
              </div>
            ) : (
              <>
                {effectiveFares.map((fare) => (
                  <button
                    key={fare.id}
                    className={`sb-fare-column-head ${selectedFare === fare.id ? "selected" : ""}`}
                    onClick={() => setSelectedFare(fare.id)}
                  >
                    <i
                      className={`bi ${selectedFare === fare.id ? "bi-record-circle-fill" : "bi-circle"}`}
                    />
                    <span>
                      <strong>{money(fare.price)}</strong>
                      <small>{fare.name}</small>
                    </span>
                  </button>
                ))}

                {fareRows.map((row) => (
                  <div className="sb-fare-row" key={row.label}>
                    <div className="sb-service-label">
                      <i className={`bi ${row.icon}`} />
                      <span>
                        <b>{row.label}</b>
                        {row.note && <small>{row.note}</small>}
                      </span>
                    </div>

                    {row.values.map((valLines, index) => {
                      const fareObj = effectiveFares[index];
                      const isSelected = fareObj && selectedFare === fareObj.id;
                      return (
                        <button
                          key={index}
                          className={`sb-fare-cell ${isSelected ? "selected" : ""}`}
                          onClick={() => fareObj && setSelectedFare(fareObj.id)}
                        >
                          {valLines.map((line, lineIdx) => (
                            <span key={lineIdx}>{line}</span>
                          ))}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </>
            )}
          </div>

          <p className="sb-fare-important">
            <b>Important:</b> Details are based on live flight fare options. Fees
            apply per traveller and exclude extra convenience/service fees.
          </p>
        </div>

        <div className="sb-modal-foot">
          <span>
            <b>{money(total)}</b> /{" "}
            {travellers > 1 ? `${travellers} adults` : "adult"}
          </span>
          <button className="sb-primary" onClick={() => onContinue(currentFareObj)}>
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}
