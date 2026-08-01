import React, { useState, useRef, useEffect } from "react";

export default function CustomSelect({
  id,
  value,
  options = [],
  onChange,
  onBlur,
  className = "",
  placeholder = "Select",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Normalize options array into { value, label } format
  const normalizedOptions = options.map((opt) =>
    typeof opt === "object" && opt !== null
      ? opt
      : { value: opt, label: opt }
  );

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        if (isOpen) {
          setIsOpen(false);
          if (onBlur) onBlur();
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onBlur]);

  const handleSelect = (val) => {
    onChange(val);
    setIsOpen(false);
    if (onBlur) onBlur();
  };

  return (
    <div
      ref={containerRef}
      className={`hgd-custom-select-container ${className} ${isOpen ? "is-open" : ""}`}
      id={id}
    >
      <div
        className="hgd-select-trigger"
        onClick={() => setIsOpen((prev) => !prev)}
        tabIndex={0}
        role="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="hgd-select-value">
          {selectedOption
            ? className.includes("hgd-country-code")
              ? selectedOption.value
              : selectedOption.label
            : placeholder}
        </span>
        <i className="bi bi-chevron-down hgd-select-arrow" />
      </div>

      {isOpen && (
        <ul className="hgd-select-menu" role="listbox">
          {normalizedOptions.map((opt) => (
            <li
              key={opt.value}
              className={`hgd-select-option ${opt.value === value ? "is-selected" : ""}`}
              onClick={() => handleSelect(opt.value)}
              role="option"
              aria-selected={opt.value === value}
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
