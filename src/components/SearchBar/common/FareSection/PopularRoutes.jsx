import PopularSuggestions from "../PopularSuggestions";

/**
 * Thin Flight-flavored wrapper around the shared PopularSuggestions
 * component. Kept as its own file/name so nothing importing "PopularRoutes"
 * has to change.
 */
export default function PopularRoutes({ routes, onSelect }) {
  return (
    <PopularSuggestions
      items={routes}
      getLabel={(route) => `${route.from} → ${route.to}`}
      getKey={(route) => `${route.from}-${route.to}`}
      onSelect={onSelect}
      rowClassName="common-popular-row"
      itemClassName="common-popular-btn"
    />
  );
}
