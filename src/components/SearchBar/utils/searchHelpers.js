/**
 * Generic client-side search/filter helper shared by the new hooks
 * (useHotelSearch, useCabSearch, usePackageSearch).
 *
 * NOTE: FlightSearchBar's stack already has an equivalent
 * `common/Dropdown/utils/dropdownHelpers.js#filterItems`, imported directly
 * by FlightSearchBar.jsx. That file lives inside the SearchBar component
 * tree (`common/`), while this one lives at the app-level `utils/` the rest
 * of your hooks already use (`../../utils/...`). Rather than have hooks/
 * reach back into a specific component's `common/` folder — a layering
 * inversion — this is kept as a second, intentional copy of the same 12
 * lines. If your build tooling supports a path alias (e.g. `@/utils/...`),
 * point both call sites at one file and delete the other.
 */
export const filterItems = (items, searchText, searchKeys = []) => {
  if (!searchText || !searchText.trim()) {
    return items;
  }

  const query = searchText.toLowerCase();

  return items.filter((item) => {
    if (typeof item === "string") {
      return item.toLowerCase().includes(query);
    }
    return searchKeys.some((key) =>
      String(item?.[key] ?? "")
        .toLowerCase()
        .includes(query),
    );
  });
};
