export default function PopularRoutes({ routes, onSelect }) {
  return (
    <div className="fsb-popular-row">
      <span className="common-section-label">Popular</span>

      {routes.map((route) => (
        <button
          key={`${route.from}-${route.to}`}
          type="button"
          className="fsb-popular-btn"
          onClick={() => onSelect(route)}
        >
          {route.from} → {route.to}
        </button>
      ))}
    </div>
  );
}
