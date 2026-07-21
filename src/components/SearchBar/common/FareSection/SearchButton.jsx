export default function SearchButton({ onSearch }) {
  return (
    <div className="fsb-search-box">
      <button className="fsb-search-btn" type="button" onClick={onSearch}>
        <i className="bi bi-search fsb-search-icon" />
        Search Flights
      </button>
    </div>
  );
}
