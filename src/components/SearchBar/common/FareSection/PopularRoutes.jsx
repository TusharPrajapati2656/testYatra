import PopularSuggestions from "../popular/PopularSuggestions";

export default function PopularRoutes({ routes, onSelect }) {
  return (
    <PopularSuggestions
      label="Popular"
      items={routes}
      variant="card"
      rowClassName="fsb-popular-row"
      itemClassName="fsb-popular-card"
      getKey={(route) => `${route.from}-${route.to}`}
      getLabel={(route) => `${route.fromName || route.from} → ${route.toName || route.to}`}
      getSubtitle={(route) => route.subText}
      getIcon={(route) => route.image}
      onSelect={onSelect}
    />
  );
}


