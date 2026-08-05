import { useState } from "react";
import { isWishlisted, toggleWishlistItem } from "../../../../../utils/wishlist";

/**
 * Manages the set of saved ("favourited") country ids.
 *
 * @param {string[]} initial - Optional initial list of saved country ids.
 */
export function useSavedCountries(initial = []) {
  const [savedIds, setSavedIds] = useState(() => initial.filter((id) => isWishlisted(`visa-${id}`)));

  const toggleSaved = (country) => {
    const wishlistId = `visa-${country.id}`;
    const isSaved = toggleWishlistItem({ id: wishlistId, type: "Visa", title: country.name, subtitle: `Visa processing: ${country.processing}`, image: country.image, price: country.price });
    setSavedIds((current) => isSaved ? [...current.filter((id) => id !== country.id), country.id] : current.filter((id) => id !== country.id));
  };

  return { savedIds, toggleSaved };
}
