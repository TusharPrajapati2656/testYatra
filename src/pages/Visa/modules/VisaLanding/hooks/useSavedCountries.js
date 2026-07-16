import { useState } from "react";

/**
 * Manages the set of saved ("favourited") country ids.
 *
 * @param {string[]} initial - Optional initial list of saved country ids.
 */
export function useSavedCountries(initial = []) {
  const [savedIds, setSavedIds] = useState(initial);

  const toggleSaved = (id) =>
    setSavedIds((current) =>
      current.includes(id)
        ? current.filter((savedId) => savedId !== id)
        : [...current, id],
    );

  return { savedIds, toggleSaved };
}
