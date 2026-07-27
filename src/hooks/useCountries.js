import { useState, useEffect } from "react";
import { fetchCountriesFromApi, DEFAULT_COUNTRIES } from "../services/countryService";

export function useCountries() {
  const [countries, setCountries] = useState(DEFAULT_COUNTRIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetchCountriesFromApi().then((list) => {
      if (isMounted && Array.isArray(list) && list.length > 0) {
        setCountries(list);
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return { countries, loading };
}
