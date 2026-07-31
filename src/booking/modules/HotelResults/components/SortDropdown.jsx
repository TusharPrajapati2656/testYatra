import { useEffect, useRef, useState } from "react";

const SORT_OPTIONS = [
  ["recommended", "Recommended"],
  ["price", "Price: Low to High"],
  ["price_high", "Price: High to Low"],
  ["rating", "Guest Rating"],
];

/**
 * Animated sort dropdown with outside-click dismissal.
 */
export default function SortDropdown({ sort, setSort }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const activeLabel =
    SORT_OPTIONS.find(([id]) => id === sort)?.[1] || "Recommended";

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleSelect = (id) => {
    setSort(id);
    setIsOpen(false);
  };

  return (
    <div className="hsb-sort-container" ref={dropdownRef}>
      <span className="hsb-sort-label">Sort by:</span>

      <div className="hsb-sort-dropdown">
        <button
          type="button"
          className={`hsb-sort-trigger ${isOpen ? "hsb-sort-trigger-open" : ""}`}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        >
          <span>{activeLabel}</span>
          <i
            className={`bi bi-chevron-down hsb-sort-chevron ${
              isOpen ? "sb-chevron-rotated" : ""
            }`}
          />
        </button>

        {isOpen && (
          <ul className="hsb-sort-menu" role="listbox">
            {SORT_OPTIONS.map(([id, label]) => {
              const isActive = sort === id;
              return (
                <li key={id} role="option" aria-selected={isActive}>
                  <button
                    type="button"
                    className={`hsb-sort-option ${isActive ? "active" : ""}`}
                    onClick={() => handleSelect(id)}
                  >
                    <span>{label}</span>
                    {isActive && <i className="bi bi-check2 hsb-sort-check" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
