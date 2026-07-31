import { useState } from "react";
import api from "../services/api";

// On-demand live-price check — GET /flights/fare-quote?resultIndex=&traceId=.
// Unlike useFlightSSR this isn't effect-driven: it's meant to run once, right
// before the traveller leaves Review, not on every mount/param change.
export function useFareQuote() {
  const [status, setStatus] = useState("idle"); // idle | checking | done | unavailable
  const [error, setError] = useState(null);

  const checkFare = async (resultIndex, traceId) => {
    if (!resultIndex || !traceId) return null;
    setStatus("checking");
    setError(null);
    try {
      const { data } = await api.get("/flights/fare-quote", {
        params: { resultIndex, traceId },
      });
      setStatus("done");
      return data;
    } catch (err) {
      setError(err.response?.data?.error || "Could not confirm the live fare.");
      setStatus("unavailable");
      return null;
    }
  };

  return { checkFare, status, error };
}
