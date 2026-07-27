import { useEffect, useState } from "react";
import api from "../services/api";
import { destinationOptions } from "../data/destinationData";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80";

const mapDestination = (row) => ({
  id: row.id,
  city: row.city,
  country: row.country || "India",
  image: row.image_url || FALLBACK_IMAGE,
  originCode: "DEL",
  destinationCode: row.airport_code,
  stops: 0,
  durationLabel: "Direct",
  startingFare: { amount: row.price_from ?? 2999, currency: "₹" },
  discountPercent: null,
  bestTimeToFly: "Year-round",
  isTrending: false,
});

// Starts with the bundled catalogue so the section renders instantly, then
// swaps in the live /destinations/popular list once it resolves (requires
// an authenticated session — silently keeps the fallback otherwise).
export function useDestinations() {
  const [destinations, setDestinations] = useState(destinationOptions);

  useEffect(() => {
    let cancelled = false;

    api
      .get("/destinations/popular")
      .then(({ data }) => {
        if (cancelled || !Array.isArray(data) || !data.length) return;
        setDestinations(data.map(mapDestination));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return destinations;
}
