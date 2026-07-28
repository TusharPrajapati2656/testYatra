export default function SearchButton({ onSearch, label = "Search Flights" }) {
  return (
    <div className="fsb-search-box text-center justify-content-center">
      <button className="fsb-search-btn" type="button" onClick={onSearch}>
        <i className="bi bi-search fsb-search-icon" />
        {label}
      </button>
    </div>
  );
}
