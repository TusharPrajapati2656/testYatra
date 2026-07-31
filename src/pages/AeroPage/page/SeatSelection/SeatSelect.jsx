import "./SeatSelect.css";
import { useEffect, useMemo, useState } from "react";
import useSeatSelection from "../../hooks/useSeatSelection";
import { useFlightSSR } from "../../../../hooks/useFlightSSR";
import { getSeatEligibleTravellers, money } from "../../../../booking/shared/bookingData";
import ItineraryCard from "../../../../booking/modules/ItineraryCard/ItineraryCard";
import PriceSummary from "../../../../components/common/PriceSummary/PriceSummary";
import vegMealImg from "../../../../assets/images/meals/veg-meal.jpg";
import nonVegMealImg from "../../../../assets/images/meals/non-veg-meal.jpg";
import baggageImg from "../../../../assets/images/buggage/buggage.jpg";

import PassengerList from "../../components/SeatSelection/PassengerList";
import Legend from "../../components/SeatSelection/Legend";
import SeatMap from "../../components/SeatSelection/SeatMap";

const formatDate = (date) => {
  if (!date) return "Date not selected";
  return new Date(date).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStopLabel = (stops) => {
  if (stops === 0) return "Non-stop";
  if (stops === 1) return "1 Stop";
  return `${stops || 0} Stops`;
};

// Backend SeatSegment.seats[] -> the flat shape SeatMap/Seat already render.
// `priorSeats` (optional) is a previously-saved selection for this same
// flight (e.g. returning from Payment) — any seat whose id matches gets
// pre-marked selected/passengerId instead of starting blank.
const normalizeSeatList = (segment, priorSeats = []) => {
  if (!segment) return [];
  return segment.seats.map((s) => {
    const prior = priorSeats.find((p) => (p.id || p) === s.code);
    return {
      id: s.code,
      row: s.row,
      column: s.col,
      category: s.category,
      available: s.available,
      occupied: !s.available,
      selected: !!prior,
      passengerId: prior?.passengerId ?? null,
      price: s.price,
      // Kept as-is so a selected seat can be sent back to POST /bookings'
      // seatDynamic unchanged — the Ticket call needs TekTravels' exact shape.
      raw: s.raw,
    };
  });
};

const NO_EXTRA_BAGGAGE = { id: "none", title: "Included baggage only", price: 0, image: null };

const SeatSelection = ({
  search = {},
  booking = {},
  flight: flightOverride,
  fare: fareOverride,
  legLabel,
  continueLabel = "Continue to payment",
  insurance = false,
  promo = false,
  travellerData = [],
  // Prior seats/meals/baggage for this exact leg, if any (e.g. navigating
  // back from Payment) — pre-fills the pickers instead of starting blank.
  initialSelection,
  onContinue,
  onBack,
}) => {
  // One meal per eligible passenger (not a quantity cart) — stored as
  // {passengerId: mealId}. Meals are saved (in legSelections/onContinue) as
  // a [{id, qty: 1, passengerId, ...}] list, one entry per passenger who
  // picked something; rebuild the map this page edits internally from that.
  const [selectedMeals, setSelectedMeals] = useState(() => {
    const map = {};
    (initialSelection?.meals || []).forEach((m) => {
      if (m?.passengerId && m?.id) map[m.passengerId] = m.id;
    });
    return map;
  });
  const [activeComfortTab, setActiveComfortTab] = useState("seat");
  const [showFlightDetail, setShowFlightDetail] = useState(false);
  // Nudges the traveller to look at meals/baggage once, the first time they
  // hit Continue with seats done — after that (whether they added
  // something or explicitly skipped) it gets out of the way.
  const [showAddonsPrompt, setShowAddonsPrompt] = useState(false);
  const [addonsPromptDone, setAddonsPromptDone] = useState(false);
  // Own double-submit guard, independent of whatever the parent (SeatPage)
  // shows while it re-checks the live fare — this button shouldn't be
  // clickable a second time once onContinue has fired, backdrop or not.
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Round trip: SeatPage passes the currently-active leg's flight/fare
  // explicitly; one-way callers fall back to booking.flight/booking.fare.
  const flight = flightOverride || booking.flight || {};
  const fare = fareOverride || booking.fare || {};

  // Real seat map / baggage / meals for this exact flight — needs the
  // ResultIndex + TraceId that rode along on booking.flight since Results.jsx.
  const ssr = useFlightSSR(flight.id, flight.traceId);
  // One SSR segment per physical flight leg — a non-stop flight has one,
  // a 1-stop flight has two (departure leg + the leg after the stop), etc.
  const segments = ssr.segments;
  const segmentSeatLists = useMemo(
    () =>
      segments.map((seg, segIndex) =>
        normalizeSeatList(
          seg,
          (initialSelection?.seats || []).filter((s) => (s.segmentIndex ?? 0) === segIndex),
        ),
      ),
    [segments, initialSelection],
  );

  const baggageOptions = useMemo(() => [NO_EXTRA_BAGGAGE, ...ssr.baggage], [ssr.baggage]);
  const [selectedBaggage, setSelectedBaggage] = useState(NO_EXTRA_BAGGAGE);
  useEffect(() => {
    // Restore the previously-picked baggage option (matched by id) once the
    // real options have loaded — falls back to the default "included only"
    // entry if there was no prior pick or it's no longer offered.
    const priorId = initialSelection?.baggage?.id;
    const match = priorId && baggageOptions.find((o) => o.id === priorId);
    setSelectedBaggage(match || baggageOptions[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initialSelection is only meant to apply once baggageOptions loads/changes
  }, [baggageOptions]);

  // Infants travel on an adult's lap — they don't get their own seat, so
  // they're left out of seat selection entirely (Adults + Children only).
  const seatEligibleTravellers = useMemo(
    () => getSeatEligibleTravellers(travellerData),
    [travellerData],
  );

  // Hook elements
  const {
    seatRows,
    passengers,
    activePassengerId,
    selectedSeats,
    totalAmount,
    gst,
    grandTotal,
    activeSegmentIndex,
    setActiveSegmentIndex,
    segmentCompletion,
    isSeatSelectionComplete,
    selectPassenger,
    selectSeat,
    removeSeat,
    resetSelection,
  } = useSeatSelection(seatEligibleTravellers, segmentSeatLists);

  const segment = segments[activeSegmentIndex] || null;
  const activeSeatList = segmentSeatLists[activeSegmentIndex] || [];
  const seatMapAvailable = activeSeatList.length > 0;
  const hasMultipleLegs = segments.length > 1;

  // Price of each passenger's pick on the currently active leg, for the
  // "Select Passenger" sidebar badge — looked up against this segment's own
  // seat list (not the flat selectedSeats) since seat codes like "3E" can
  // repeat across segments on different physical aircraft.
  const passengersWithSeatPrice = passengers.map((p) => ({
    ...p,
    seatPrice: p.seat ? (activeSeatList.find((s) => s.id === p.seat)?.price ?? 0) : 0,
  }));

  // Total picks required/made across every leg that actually has a seat map
  // — the "(x/y)" counter and the alert below should count the whole trip,
  // not just whichever leg is on screen right now.
  const legsRequiringSeats = segmentSeatLists.filter((list) => list.length > 0).length;
  const totalRequired = passengers.length * legsRequiringSeats;
  const selectedCount = selectedSeats?.length || 0;
  const selectedSeatLabels = selectedSeats
    .map((seat) => seat.id || seat)
    .join(", ");

  // One entry per passenger who picked a meal — qty stays 1 each (real
  // per-passenger selection, not a summed cart), so Payment.jsx's existing
  // `flatMap(m => Array.from({length: m.qty}, ...))` keeps working unchanged.
  const mealsSummaryList = useMemo(() => {
    return Object.entries(selectedMeals)
      .map(([passengerId, mealId]) => {
        const meal = ssr.meals.find((m) => m.id === mealId);
        if (!meal) return null;
        const passenger = passengers.find((p) => p.id === Number(passengerId));
        return { ...meal, qty: 1, passengerId: Number(passengerId), passengerName: passenger?.name };
      })
      .filter(Boolean);
  }, [selectedMeals, ssr.meals, passengers]);

  const totalMealsPrice = useMemo(() => {
    return mealsSummaryList.reduce(
      (sum, item) => sum + item.price * item.qty,
      0,
    );
  }, [mealsSummaryList]);

  const addonsTotal = useMemo(
    () => totalMealsPrice + (selectedBaggage?.price || 0) * passengers.length,
    [totalMealsPrice, selectedBaggage, passengers.length],
  );

  const finalTotal = grandTotal + addonsTotal;
  const airlineCode =
    flight.code?.split(" ")?.[0] || flight.airline?.slice(0, 2) || "--";
  const checkInKg = fare.id === "value" ? 15 : fare.id === "flex" ? 20 : 25;
  // Prefer the leg's own from/to (correct for both outbound and a swapped
  // return leg) over search.from/to, which only ever reflects the outbound.
  const routeFrom = flight.from || search.from || "--";
  const routeTo = flight.to || search.to || "--";

  // One meal at a time per passenger — picking a new one replaces whatever
  // this passenger had chosen before; clicking their current pick again
  // clears it (same toggle pattern selectSeat already uses).
  const handleSelectMeal = (mealId) => {
    setSelectedMeals((prev) => {
      const next = { ...prev };
      if (next[activePassengerId] === mealId) {
        delete next[activePassengerId];
      } else {
        next[activePassengerId] = mealId;
      }
      return next;
    });
  };

  const handleProceedCheck = (actionFn) => {
    if (!isSeatSelectionComplete) {
      alert(
        hasMultipleLegs
          ? `⚠️ Please select seats for all passengers on every leg (${selectedCount}/${totalRequired} Selected) before proceeding!`
          : `⚠️ Please select seats for all passengers (${selectedCount}/${totalRequired} Selected) before proceeding!`,
      );
      setActiveComfortTab("seat");
      return;
    }
    actionFn?.();
  };

  const proceedToPayment = () => {
    setIsSubmitting(true);
    onContinue?.(selectedSeats, { meals: mealsSummaryList, baggage: selectedBaggage });
  };

  // Continue button: once seats are done, ask once whether they want meals/
  // baggage before going to Payment — skipped if this flight offers neither,
  // or the traveller already picked a meal/baggage themselves via the tabs.
  const hasChosenAddons =
    mealsSummaryList.length > 0 || (selectedBaggage && selectedBaggage.id !== NO_EXTRA_BAGGAGE.id);

  const attemptContinue = () => {
    handleProceedCheck(() => {
      const hasAddonsToOffer = ssr.meals.length > 0 || ssr.baggage.length > 0;
      if (addonsPromptDone || hasChosenAddons || !hasAddonsToOffer) {
        proceedToPayment();
      } else {
        setShowAddonsPrompt(true);
      }
    });
  };

  const ssrLoading = ssr.status === "idle" || ssr.status === "loading";
  const ssrUnavailable = ssr.status === "unavailable";
  // A 410 means the search session itself expired (see useFlightSSR.js) —
  // continuing toward payment would just fail again at booking, unlike a
  // genuine "this flight has no SSR to offer" case, which is safe to skip.
  const ssrSessionExpired = ssrUnavailable && ssr.errorStatus === 410;

  return (
    <div className="seat-selection-page">
      <div className="seat-selection-container container">
        <section className="seat-left">

          {/* Comfort Add-ons Structure */}
          <section className="comfort-card">
            <div className="comfort-heading">
              <h2>Comfort on your {legLabel ? `${legLabel} Trip` : "Trip"}</h2>
              <div className="comfort-heading-actions">
                <button
                  type="button"
                  className="sb-your-flight-icon"
                  onClick={() => setShowFlightDetail(true)}
                  aria-label="View your flight details"
                  title="Your flight"
                >
                  <i className="bi bi-airplane-engines" /> Your flight
                </button>
                <button
                  type="button"
                  className="skip-btn"
                  disabled={isSubmitting}
                  onClick={() => {
                    // Explicit skip — don't also show the addons popup.
                    setAddonsPromptDone(true);
                    handleProceedCheck(proceedToPayment);
                  }}
                >
                  Skip add-ons
                </button>
              </div>
            </div>

            {showFlightDetail && (
              <div
                className="sb-modal-backdrop"
                onMouseDown={() => setShowFlightDetail(false)}
              >
                <div
                  className="sb-flight-detail-modal"
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <div className="sb-modal-head">
                    <h2>Your Flight</h2>
                    <button
                      onClick={() => setShowFlightDetail(false)}
                      aria-label="Close"
                    >
                      <i className="bi bi-x-lg" />
                    </button>
                  </div>
                  <ItineraryCard search={search} booking={booking} flight={flight} fare={fare} label={legLabel} />
                </div>
              </div>
            )}

            {showAddonsPrompt && (
              <div
                className="sb-modal-backdrop"
                onMouseDown={() => setShowAddonsPrompt(false)}
              >
                <div
                  className="sb-flight-detail-modal sb-addons-prompt-modal"
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <div className="sb-modal-head">
                    <h2>Add meals or extra baggage?</h2>
                    <button
                      onClick={() => setShowAddonsPrompt(false)}
                      aria-label="Close"
                    >
                      <i className="bi bi-x-lg" />
                    </button>
                  </div>
                  <div className="sb-addons-prompt-body">
                    <p>
                      Your seats are set. Add meals or extra baggage now, or skip
                      straight to payment.
                    </p>
                    <div className="sb-addons-prompt-options">
                      {ssr.meals.length > 0 && (
                        <button
                          type="button"
                          className="sb-addons-prompt-option"
                          onClick={() => {
                            setShowAddonsPrompt(false);
                            setAddonsPromptDone(true);
                            setActiveComfortTab("meal");
                          }}
                        >
                          <i className="bi bi-cup-hot" />
                          <span>
                            <b>Add Meals</b>
                            <small>{ssr.meals.length} option{ssr.meals.length === 1 ? "" : "s"} available</small>
                          </span>
                        </button>
                      )}
                      {ssr.baggage.length > 0 && (
                        <button
                          type="button"
                          className="sb-addons-prompt-option"
                          onClick={() => {
                            setShowAddonsPrompt(false);
                            setAddonsPromptDone(true);
                            setActiveComfortTab("baggage");
                          }}
                        >
                          <i className="bi bi-suitcase2" />
                          <span>
                            <b>Add Baggage</b>
                            <small>{ssr.baggage.length} option{ssr.baggage.length === 1 ? "" : "s"} available</small>
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="sb-addons-prompt-actions">
                    <button
                      type="button"
                      className="skip-btn"
                      disabled={isSubmitting}
                      onClick={() => {
                        setShowAddonsPrompt(false);
                        setAddonsPromptDone(true);
                        proceedToPayment();
                      }}
                    >
                      Skip, continue to payment <i className="bi bi-arrow-right" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {ssrLoading ? (
              <div className="addon-disabled-hint">
                <i className="bi bi-arrow-repeat" /> Loading seat map, baggage
                and meal options from the airline…
              </div>
            ) : ssrSessionExpired ? (
              <div className="addon-disabled-hint">
                {ssr.error || "Your search session has expired."} Please go back
                and search again — continuing would fail once you try to book.{" "}
                <button type="button" className="skip-btn" onClick={onBack}>
                  Go back
                </button>
              </div>
            ) : ssrUnavailable ? (
              <div className="addon-disabled-hint">
                {ssr.error || "Seat selection and add-ons aren't offered for this flight"}{" "}
                — you can continue without them.
              </div>
            ) : (
              <>
                <div className="comfort-tabs">
                  <button
                    type="button"
                    className={activeComfortTab === "seat" ? "active" : ""}
                    onClick={() => setActiveComfortTab("seat")}
                  >
                    <i className="bi bi-person-square" /> Select Seats (
                    {selectedCount}/{totalRequired}){" "}
                    {legsRequiringSeats > 0 && <span className="compulsory-dot">*</span>}
                  </button>
                  <button
                    type="button"
                    className={activeComfortTab === "baggage" ? "active" : ""}
                    onClick={() => setActiveComfortTab("baggage")}
                  >
                    <i className="bi bi-suitcase2" /> Add Baggage
                  </button>
                  <button
                    type="button"
                    className={activeComfortTab === "meal" ? "active" : ""}
                    onClick={() => setActiveComfortTab("meal")}
                  >
                    <i className="bi bi-cup-hot" /> Meals
                    {ssr.meals.length > 0 && ` (${mealsSummaryList.length}/${passengers.length})`}
                  </button>
                </div>

                {hasMultipleLegs ? (
                  <div
                    className="route-tabs seat-leg-tabs"
                    role="radiogroup"
                    aria-label="Select flight leg for seat selection"
                  >
                    {segments.map((seg, index) => {
                      const label = index === 0 ? "Departure Seat" : `Stop ${index} Seat`;
                      const legRoute =
                        seg.origin && seg.destination ? `${seg.origin} – ${seg.destination}` : null;
                      const legDone = segmentCompletion[index];

                      return (
                        <label
                          key={seg.segmentKey || index}
                          className={`seat-leg-tab ${activeSegmentIndex === index ? "active" : ""}`}
                        >
                          <input
                            type="radio"
                            name="seat-leg"
                            checked={activeSegmentIndex === index}
                            onChange={() => setActiveSegmentIndex(index)}
                          />
                          <span className="seat-leg-tab-label">{label}</span>
                          {legRoute && <span className="seat-leg-tab-route">{legRoute}</span>}
                          {legDone && <i className="bi bi-check-circle-fill seat-leg-tab-check" />}
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <div className="route-tabs">
                    <button type="button" className="active">
                      {routeFrom}-{routeTo}
                    </button>
                  </div>
                )}

                <div className="comfort-content">
                  {/* SEAT SELECT SUB VIEW */}
                  {activeComfortTab === "seat" &&
                    (seatMapAvailable ? (
                      <div className="seat-workspace">
                        <div className="seat-sidebar">
                          <PassengerList
                            passengers={passengersWithSeatPrice}
                            activePassengerId={activePassengerId}
                            onPassengerSelect={selectPassenger}
                            onRemoveSeat={removeSeat}
                          />
                        </div>
                        <div className="seat-main">
                          <div className="seat-legend-panel">
                            <Legend />
                          </div>
                          <div className="seat-stage">
                            <SeatMap
                              seatRows={seatRows}
                              columns={segment?.columns || []}
                              aisleAfter={segment?.aisleAfter ?? 0}
                              onSeatClick={selectSeat}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="addon-disabled-hint">
                        Seat selection isn't offered for this flight.
                      </div>
                    ))}

                  {activeComfortTab === "baggage" &&
                    (ssr.baggage.length ? (
                      <div className="comfort-option-grid">
                        {baggageOptions.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            className={`baggage-card ${
                              selectedBaggage.id === option.id ? "selected" : ""
                            }`}
                            onClick={() => setSelectedBaggage(option)}
                          >
                            <div className="baggage-card-image">
                              {option.image || option.id !== "none" ? (
                                <img src={option.image || baggageImg} alt={option.title} />
                              ) : (
                                <i className="bi bi-suitcase2-fill baggage-fallback-icon" />
                              )}
                            </div>

                            <div className="baggage-card-copy">
                              <b>{option.title}</b>
                              {option.weight && (
                                <small>+{option.weight} kg</small>
                              )}
                              <span className="baggage-price">
                                {option.price ? `₹${option.price}` : "Included"}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="addon-disabled-hint">
                        No extra baggage options for this flight.
                      </div>
                    ))}

                  {/* MEAL SUB VIEW — one meal per real passenger (Adults +
                      Children only, same eligibility as seats; infants
                      travel on an adult's lap and don't get their own
                      meal), not a multi-quantity cart. */}
                  {activeComfortTab === "meal" &&
                    (ssr.meals.length ? (
                      <div className="meal-workspace">
                        {passengers.length > 1 && (
                          <div className="meal-passenger-tabs" role="radiogroup" aria-label="Select passenger for meal">
                            {passengers.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                className={`meal-passenger-tab ${activePassengerId === p.id ? "active" : ""}`}
                                onClick={() => selectPassenger(p.id)}
                              >
                                <i className="bi bi-person-fill" />
                                {p.name}
                                {selectedMeals[p.id] && (
                                  <i className="bi bi-check-circle-fill meal-passenger-tab-check" />
                                )}
                              </button>
                            ))}
                          </div>
                        )}

                        <div className="meal-grid">
                          {ssr.meals.map((meal) => {
                            const isActivePick = selectedMeals[activePassengerId] === meal.id;

                            return (
                              <div
                                key={meal.id}
                                role="button"
                                tabIndex={0}
                                className={`meal-card ${isActivePick ? "selected" : ""}`}
                                onClick={() => handleSelectMeal(meal.id)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") handleSelectMeal(meal.id);
                                }}
                              >
                                {/* Image Section */}
                                <div className="meal-card-image">
                                  <img
                                    src={meal.image || (meal.type === "Veg" ? vegMealImg : nonVegMealImg)}
                                    alt={meal.title}
                                  />

                                  <span
                                    className={`meal-type ${
                                      meal.type === "Veg" ? "veg" : "nonveg"
                                    }`}
                                  />
                                </div>

                                {/* Details Section */}
                                <div className="meal-card-details">
                                  <h4 title={meal.title}>{meal.title}</h4>

                                  <div className="meal-bottom">
                                    <span className="meal-price">₹{meal.price}</span>

                                    {isActivePick ? (
                                      <span className="meal-selected-badge">
                                        <i className="bi bi-check-circle-fill" /> Selected
                                      </span>
                                    ) : (
                                      <button
                                        type="button"
                                        className="meal-add-btn"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleSelectMeal(meal.id);
                                        }}
                                      >
                                        +
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="addon-disabled-hint">
                        Meal pre-booking isn't offered for this flight.
                      </div>
                    ))}
                </div>
              </>
            )}
          </section>

          <div className="bottom-actions">
            <button
              className="continue-btn"
              onClick={attemptContinue}
              disabled={!isSeatSelectionComplete || isSubmitting}
            >
              {continueLabel}
            </button>
            <button type="button" className="back-link" onClick={onBack}>
              Back
            </button>
          </div>
        </section>

        {/* Right Panel Summary Information */}
        <aside className="seat-right">
          {/* Full running total (base fare + taxes + insurance + these
              add-ons) — same shared card used on Review/Payment, so the
              total stays consistent across the whole booking flow. Seat,
              baggage and meal prices here are all real backend values from
              useFlightSSR/useSeatSelection, not estimates. */}
          <PriceSummary
            type="flight"
            search={search}
            booking={booking}
            insurance={insurance}
            promo={promo}
            passengers={passengers}
            selectedSeats={selectedSeats}
            addons={[
              { label: "Seat selection", price: totalAmount },
              {
                label: `Meals (${mealsSummaryList.reduce((a, b) => a + b.qty, 0)})`,
                price: totalMealsPrice,
              },
              {
                label: selectedBaggage?.title || "Baggage",
                price: (selectedBaggage?.price || 0) * passengers.length,
              },
            ]}
            onContinue={attemptContinue}
            continueDisabled={!isSeatSelectionComplete || isSubmitting}
            continueLabel={continueLabel}
          />

          <section className="card addon-summary">
            <h3>Selected Extras</h3>

            {/* Real-time Selected Seats Display */}
            <div
              className="addon-summary-item"
              style={{
                marginBottom: "12px",
                paddingBottom: "12px",
                borderBottom: "1px solid #eee",
              }}
            >
              <span>Selected Seats:</span>
              <strong>
                {selectedSeats && selectedSeats.length > 0
                  ? selectedSeatLabels
                  : "None Selected"}
              </strong>
            </div>

            <div
              className="addon-summary-item"
              style={{
                flexDirection: "column",
                alignItems: "flex-start",
                gap: "5px",
              }}
            >
              <span>Meals Added:</span>
              {mealsSummaryList.length > 0 ? (
                <div className="summary-meals-list">
                  {mealsSummaryList.map((m) => (
                    <div key={m.passengerId} className="summary-meal-row">
                      <span>
                        • {m.passengerName ? `${m.passengerName}: ` : ""}
                        {m.title}
                      </span>
                      <span>₹{m.price}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <strong style={{ fontSize: "12px", color: "#999" }}>
                  No meals added (Optional)
                </strong>
              )}
            </div>
            <div
              className="addon-summary-item"
              style={{
                marginTop: "12px",
                paddingTop: "12px",
                borderTop: "1px solid #eee",
              }}
            >
              <span>Baggage</span>
              <span>
                <strong>
                  {selectedBaggage?.title}{" "}
                  {selectedBaggage?.price > 0
                    ? `(₹${selectedBaggage.price})`
                    : "(Included)"}
                </strong>
              </span>
            </div>
          </section>

          <button
            className="reset-btn"
            onClick={() => {
              resetSelection();
              setSelectedMeals({});
              setSelectedBaggage(baggageOptions[0]);
            }}
          >
            Reset Selection
          </button>
        </aside>
      </div>
    </div>
  );
};

export default SeatSelection;
