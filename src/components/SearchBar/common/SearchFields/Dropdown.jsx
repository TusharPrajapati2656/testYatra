import React from "react";

export default function Dropdown({
  query,
  setQuery,
  placeholder,
  items,
  isLoading = false,
  onSelect,
  renderItem,
  getKey,
  className = "",
}) {
  return (
    <div className={`fsb-dropdown ${className}`}>
      <input
        autoFocus
        className="fsb-dropdown-input"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {isLoading && <div className="fsb-dropdown-item">Searching airports...</div>}

      {!isLoading && items.length === 0 && query && (
        <div className="fsb-dropdown-item">No airports found</div>
      )}

      {!isLoading && items.map((item) => (
        <div
          key={getKey(item)}
          className="fsb-dropdown-item"
          onClick={() => onSelect(item)}
        >
          {renderItem(item)}
        </div>
      ))}
    </div>
  );
}
