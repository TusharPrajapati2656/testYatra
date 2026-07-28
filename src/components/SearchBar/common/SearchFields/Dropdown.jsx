import React from "react";

export default function Dropdown({
  query,
  setQuery,
  placeholder,
  items,
  onSelect,
  renderItem,
  getKey,
  className = "",
  floatingRef,
  floatingStyles,
}) {
  return (
    <div
      ref={floatingRef}
      style={floatingStyles}
      className={`fsb-dropdown ${className}`}
    >
      <input
        autoFocus
        className="fsb-dropdown-input"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {items.map((item) => (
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
