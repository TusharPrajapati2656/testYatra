import { useEffect, useState } from "react";
import api from "../services/api";
import { CITIES } from "../constants/flight/cities";

const POPULAR_CODES = CITIES.map((c) => c.code);

const CACHE_KEY = "sb_popular_cities_cache_v1";
const REFRESH_MS = 10 * 60 * 1000; // re-fetch from the backend every 10 min

function toCity(item) {
  return {
    code: item.city_code,
    city: item.city_name,
    country: item.country_code,
    // Backend has no airport_name column yet — placeholder until it's backfilled.
    airport: item.airport_name || `${item.city_name} Airport`,
  };
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCache(cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // localStorage unavailable (private mode / quota) — cache just won't persist
  }
}

let memoryCache = null;

async function fetchPopularCities() {
  const results = await Promise.all(
    POPULAR_CODES.map((code) =>
      api
        .get("/flights/cities", { params: { query: code } })
        .then(({ data }) => (data?.cities || []).find((c) => c.city_code === code))
        .catch(() => null),
    ),
  );

  return results.filter(Boolean).map(toCity);
}

// Small client-side cache of a curated set of cities pulled from the backend,
// shown in the FROM/TO dropdown before the traveller types anything. Backed
// by localStorage so it survives reloads, and refreshed from the backend
// every 10 minutes so airport data doesn't go stale.
export default function usePopularCities() {
  const [cities, setCities] = useState(
    () => memoryCache?.cities || readCache()?.cities || [],
  );

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const fresh = await fetchPopularCities();
      if (cancelled || fresh.length === 0) return;

      const cache = { cities: fresh, fetchedAt: Date.now() };
      memoryCache = cache;
      writeCache(cache);
      setCities(fresh);
    };

    const cached = memoryCache || readCache();
    const isStale = !cached || Date.now() - cached.fetchedAt > REFRESH_MS;

    if (isStale) load();
    else setCities(cached.cities);

    const interval = setInterval(load, REFRESH_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return cities;
}
