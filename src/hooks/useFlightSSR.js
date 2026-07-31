import { useEffect, useState } from "react";
import api from "../services/api";

function firstDefined(...vals) {
  for (const v of vals) if (v !== undefined && v !== null && v !== "") return v;
  return undefined;
}

// TBO's dynamic SSR arrays nest as WayType > Segment* > actual items — the
// same pattern the backend already unpacks for SeatDynamic (SegmentSeat >
// RowSeats > Seats). Baggage/MealDynamic aren't normalized server-side (the
// backend passes them through as raw `object[]`), so this tries the nested
// shape first, then a flatter one, rather than assuming one exact layout.
function flattenMeals(mealDynamic) {
  if (!Array.isArray(mealDynamic)) return [];
  const out = [];
  for (const way of mealDynamic) {
    const segMeals = way?.SegmentMeal ?? way?.SegmentMeals ?? [way];
    for (const seg of segMeals) {
      const meals = seg?.Meal ?? seg?.Meals ?? (Array.isArray(seg) ? seg : null);
      if (Array.isArray(meals)) {
        out.push(...meals);
      } else if (seg?.Code || seg?.Description) {
        out.push(seg);
      }
    }
  }
  return out;
}

function normalizeMeal(raw, index) {
  const code = firstDefined(raw.Code, raw.MealCode) ?? `meal-${index}`;
  const description = firstDefined(raw.AirlineDescription, raw.Description, raw.MealDescription) ?? "Meal";
  const price = Number(firstDefined(raw.Price, raw.Amount)) || 0;
  const image = firstDefined(raw.ImageUrl, raw.Image, raw.ImagePath, raw.MealImage) ?? null;
  const isNonVeg = /non[\s-]?veg/i.test(description) || /^N/.test(String(raw.MealType ?? ""));
  return {
    id: `${code}-${index}`,
    code,
    title: description,
    price,
    image,
    type: isNonVeg ? "Non Veg" : "Veg",
    origin: raw.Origin,
    destination: raw.Destination,
    // Kept as-is so a selected meal can be sent back to POST /bookings'
    // mealDynamic unchanged — TekTravels' Ticket call needs its own exact
    // shape back, not our normalized display fields.
    raw,
  };
}

function normalizeBaggage(raw, index) {
  const code = firstDefined(raw.Code, raw.BaggageCode) ?? `bag-${index}`;
  const weight = firstDefined(raw.Weight, raw.WeightUnit);
  const description = firstDefined(raw.Description) ?? (weight ? `+${weight} Kg` : "Extra baggage");
  const price = Number(firstDefined(raw.Price, raw.Amount)) || 0;
  const image = firstDefined(raw.ImageUrl, raw.Image, raw.ImagePath) ?? null;
  return {
    id: `${code}-${index}`,
    code,
    title: description,
    weight,
    price,
    image,
    origin: raw.Origin,
    destination: raw.Destination,
    // Kept as-is so a selected baggage option can be sent back to
    // POST /bookings' baggage array unchanged.
    raw,
  };
}

// Real seat map / meal / baggage add-ons for one flight — GET (well, POST)
// /flights/ssr. Only fetchable for a flight that came from a live search
// (needs its ResultIndex + TraceId, same requirement as /flights/fares).
export function useFlightSSR(resultIndex, traceId) {
  const [status, setStatus] = useState("idle"); // idle | loading | ready | unavailable
  const [segments, setSegments] = useState([]);
  const [meals, setMeals] = useState([]);
  const [baggage, setBaggage] = useState([]);
  const [error, setError] = useState(null);
  // 410 specifically means the search session expired (see
  // travel_backend/app/api/flights/ssr/route.ts) — distinct from a 422,
  // where the airline just genuinely has no SSR to offer. Continuing past
  // seat selection is fine for the latter; for the former it isn't, since
  // the stale session will fail again at booking.
  const [errorStatus, setErrorStatus] = useState(null);

  useEffect(() => {
    if (!resultIndex || !traceId) {
      setStatus("idle");
      return;
    }

    let cancelled = false;
    setStatus("loading");
    setError(null);
    setErrorStatus(null);

    api
      .post("/flights/ssr", { resultIndex, traceId })
      .then(({ data }) => {
        if (cancelled) return;
        setSegments(Array.isArray(data.segments) ? data.segments : []);
        setMeals(flattenMeals(data.mealDynamic).map(normalizeMeal));
        setBaggage((Array.isArray(data.baggage) ? data.baggage : []).map(normalizeBaggage));
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setSegments([]);
        setMeals([]);
        setBaggage([]);
        setError(err.response?.data?.error || "Seat map not available for this flight.");
        setErrorStatus(err.response?.status || null);
        setStatus("unavailable");
      });

    return () => {
      cancelled = true;
    };
  }, [resultIndex, traceId]);

  return { status, segments, meals, baggage, error, errorStatus };
}
