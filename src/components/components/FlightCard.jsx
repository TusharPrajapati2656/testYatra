import { Plane } from "lucide-react";
import {  ICONS } from "./icon-maps";
import { formatINR } from "../../utils/formatCurrency";
import { AIRLINE_LOGOS } from "../../data/airlineLogos";
import Tooltip from "../common/Tooltip/Tooltip";
import "./FlightCard.css";

const formatLayover = (mins) => {
  if (!mins) return "";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

/**
 * FlightCard.jsx
 * ------------------------------------------------------------------
 * Presentational-only component: receives a fully-formed flight
 * object and renders it. It has no knowledge of where the data came
 * from (static array, search API, price-graph service) — see
 * data/flights.data.js.
 *
 * @param {Object} props
 * @param {import("../data/flights.data").Flight} props.flight
 * @param {(id: string) => void} [props.onViewFares]
 * @param {(id: string) => void} [props.onToggleDetails]
 */
export default function FlightCard({ flight, onViewFares, onToggleDetails }) {
  const {
    id,
    badgeLabel,
    seatsLeft,
    fareCount,
    airline,
    departure,
    arrival,
    durationLabel,
    stopLabel,
    stopDetails,
    price,
    checkinBaggage,
    mealAvailable,
    legroomLabel,
    onTimePercent,
    baggageIncluded,
    freeCancellation,
  } = flight;

  const BadgeIcon = ICONS.badge;
  const SeatsIcon = ICONS.seats;
  const FaresIcon = ICONS.fares;
  const PriceInfoIcon = ICONS.priceInfo;
  const CtaArrowIcon = ICONS.ctaArrow;
  const StopCheckIcon = ICONS.stopCheck;
  const CheckinIcon = ICONS.checkin;
  const MealIcon = ICONS.meal;
  const ComfortIcon = ICONS.comfort;
  const OnTimeIcon = ICONS.onTime;
  const BaggageTagIcon = ICONS.baggageTag;
  const FreeCancellationIcon = ICONS.freeCancellation;
  const DetailsChevronIcon = ICONS.detailsChevron;

  return (
    <article className="fl-card">
      {/* ---------------------------------------------------------- */}
      {/* Top badge row: highlight tag + seats remaining              */}
      {/* ---------------------------------------------------------- */}
      <div className="fl-badges">
        {badgeLabel ? (
          <span className="fl-badge fl-badge--highlight">
            <BadgeIcon className="fl-badge__icon" aria-hidden="true" />
            {badgeLabel}
          </span>
        ) : (
          <span />
        )}
        <div className="fl-badges-right">
          {seatsLeft != null && (
            <span className="fl-badge fl-badge--seats">
              <SeatsIcon className="fl-badge__icon" aria-hidden="true" />
              {seatsLeft} seat{seatsLeft === 1 ? "" : "s"} left
            </span>
          )}
          {fareCount > 0 && (
            <button
              type="button"
              className="fl-badge fl-badge--fares"
              onClick={() => onViewFares?.(flight)}
            >
              <FaresIcon className="fl-badge__icon" aria-hidden="true" />
              {fareCount} fare{fareCount === 1 ? "" : "s"}
            </button>
          )}
        </div>
      </div>

      {/* ---------------------------------------------------------- */}
      {/* Main row: airline / route+time / price+CTA (CSS grid)      */}
      {/* ---------------------------------------------------------- */}
      <div className="fl-main">
        {/* Airline identity */}
        <div className="fl-airline">
          <div className="fl-airline__logo">
            <img
              src={AIRLINE_LOGOS[airline.name]}
              alt={airline.name}
              className="fl-airline__image"
            />

            <span className="fl-airline__verified" />
          </div>
          <div className="fl-airline__info">
            <b className="fl-airline__name">{airline.name}</b>
            <span className="fl-airline__number">
              {airline.flightNumber}
              <em className="fl-airline__code">{airline.code}</em>
            </span>
          </div>
        </div>

        {/* Route + timing (nested CSS grid: depart | duration | arrive) */}
        <div className="fl-route">
          <div className="fl-route__point">
            <b>{departure.time}</b>
            <small>
              {departure.airportCode} · {departure.terminal}
            </small>
            <small className="fl-route__city">{departure.city}</small>
          </div>

          <div className="fl-route__duration">
            <small>{durationLabel}</small>
            <span className="fl-route__path" aria-hidden="true">
              <Plane className="fl-route__plane" />
            </span>
            {stopDetails?.length ? (
              <Tooltip
                width={240}
                position="bottom"
                message={
                  <div className="fl-stop-tooltip">
                    {stopDetails.map((s, i) => (
                      <div key={i}>
                        Stop at <b>{s.cityName || s.airport}</b> ({s.airport})
                        {s.layoverMins ? ` — ${formatLayover(s.layoverMins)} layover` : ""}
                      </div>
                    ))}
                  </div>
                }
              >
                <small className="fl-stop-badge fl-stop-badge--hoverable">
                  <StopCheckIcon aria-hidden="true" />
                  {stopLabel}
                </small>
              </Tooltip>
            ) : (
              <small className="fl-stop-badge">
                <StopCheckIcon aria-hidden="true" />
                {stopLabel}
              </small>
            )}
          </div>

          <div className="fl-route__point fl-route__point--end">
            <b>{arrival.time}</b>
            <small>
              {arrival.airportCode} · {arrival.terminal}
            </small>
            <small className="fl-route__city">{arrival.city}</small>
          </div>
        </div>

        <div className="fl-divider" aria-hidden="true" />

        {/* Price + CTA */}
        <div className="fl-price">
          <small>Per adult</small>
          <div className="fl-price__row">
            <b>{formatINR(price)}</b>
            <PriceInfoIcon aria-label="Fare breakdown" />
          </div>
          <button
            type="button"
            className="fl-cta"
            onClick={() => onViewFares?.(flight)}
          >
            View Fares
            <CtaArrowIcon className="fl-cta__icon" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ---------------------------------------------------------- */}
      {/* Amenities row (CSS grid, 4 equal columns)                   */}
      {/* ---------------------------------------------------------- */}
      <div className="fl-amenities">
        <span>
          <CheckinIcon aria-hidden="true" />
          {checkinBaggage} <small>Check-in</small>
        </span>
        <span>
          <MealIcon aria-hidden="true" />
          Meal <small>{mealAvailable ? "Available" : "Not included"}</small>
        </span>
        <span>
          <ComfortIcon aria-hidden="true" />
          Comfort <small>{legroomLabel}</small>
        </span>
        <span className="fl-amenity-badge">
          <OnTimeIcon aria-hidden="true" />
          <span>
            On-time <small>{onTimePercent}% flights</small>
          </span>
        </span>
      </div>

      {/* ---------------------------------------------------------- */}
      {/* Footer: policy notes + details toggle                      */}
      {/* ---------------------------------------------------------- */}
      <div className="fl-foot">
        <div className="fl-foot__left">
          {baggageIncluded && (
            <span>
              <BaggageTagIcon aria-hidden="true" />
              Baggage included
            </span>
          )}
          {freeCancellation && (
            <span>
              <FreeCancellationIcon aria-hidden="true" />
              Free Cancellation*
            </span>
          )}
        </div>
        <button
          type="button"
          className="fl-details-toggle"
          onClick={() => onToggleDetails?.(id)}
        >
          Flight Details
          <DetailsChevronIcon aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
