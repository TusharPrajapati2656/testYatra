import { useMemo, useRef, useState } from "react";

/**
 * Encapsulates all search-box behaviour for the Visa Landing page:
 * query state, filtered matches, keyboard navigation (Arrow keys / Enter / Escape),
 * and input focus management.
 *
 * @param {Array<object>} countries - Full list of searchable countries.
 * @param {(id: string) => void} onSelect - Called with the country id when a
 *   result is chosen (via Enter or click).
 */
export function useVisaSearch(countries, onSelect) {
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);

  const matches = useMemo(
    () =>
      countries.filter((country) =>
        country.name.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [countries, query],
  );

  const showSuggestions = query.trim().length > 0;

  const updateQuery = (value) => {
    setQuery(value);
    setActive(-1);
  };

  const clearQuery = () => {
    setQuery("");
    setActive(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (!matches.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => Math.min(value + 1, matches.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => Math.max(value - 1, 0));
    }
    if (event.key === "Enter") {
      event.preventDefault();
      onSelect(matches[active >= 0 ? active : 0].id);
    }
    if (event.key === "Escape") {
      setQuery("");
      setActive(-1);
    }
  };

  return {
    inputRef,
    query,
    active,
    matches,
    showSuggestions,
    updateQuery,
    clearQuery,
    handleKeyDown,
  };
}
