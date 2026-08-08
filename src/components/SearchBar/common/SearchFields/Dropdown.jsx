import React from "react";

/**
 * Generic search-input + filtered-list dropdown. className/inputClassName/
 * itemClassName now default to Flight's original hardcoded values (which
 * used to be baked in as `fsb-dropdown ${className}`), so existing callers
 * that don't pass them render identically. Callers that need a different
 * look (Hotel/Cab/Package) pass their own classnames outright instead of
 * appending to Flight's.
 */
export default function Dropdown({
  query,
  setQuery,
  placeholder,
  items,
  onSelect,
  renderItem,
  getKey,
  className = "fsb-dropdown",
  inputClassName = "fsb-dropdown-input",
  itemClassName = "fsb-dropdown-item",
  emptyMessage,
  emptyClassName = "fsb-dropdown-empty",
  isLoading = false,
}) {
  return (
    <div className={className}>
      <input
        autoFocus
        className={inputClassName}
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {isLoading && (
        <div className={emptyClassName}>
          <i className="bi bi-arrow-repeat spin" /> Loading destinations...
        </div>
      )}

      {!isLoading && emptyMessage && items.length === 0 && (
        <div className={emptyClassName}>{emptyMessage}</div>
      )}

      {!isLoading &&
        items.map((item, index) => (
          <div
            key={getKey ? getKey(item, index) : index}
            className={itemClassName}
            onClick={() => onSelect(item)}
          >
            {renderItem(item)}
          </div>
        ))}
    </div>
  );
}
