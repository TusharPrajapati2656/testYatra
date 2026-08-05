import { useState, useEffect, useRef } from "react";

export default function CustomDropdown({
  value,
  options,
  onChange,
  icon,
  placeholder = "Select option",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const selected = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  return (
    <div className={`sb-custom-dropdown ${isOpen ? "is-open" : ""}`} ref={ref}>
      <button
        type="button"
        className="sb-dropdown-trigger"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
      >
        <span className="sb-dropdown-label">
          {icon && <i className={`bi ${icon} sb-dropdown-icon`} />}
          <span className="sb-dropdown-text">
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <i
          className={`bi bi-chevron-down sb-dropdown-arrow ${isOpen ? "sb-arrow-rotate" : ""}`}
        />
      </button>
      {isOpen && (
        <ul className="sb-dropdown-menu">
          {options.map((opt) => (
            <li
              key={opt.value}
              className={`sb-dropdown-item ${opt.value === value ? "is-selected" : ""}`}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
            >
              <div className="sb-dropdown-item-content">
                <span className="sb-dropdown-item-title">{opt.label}</span>
                {opt.sublabel && (
                  <span className="sb-dropdown-item-sub">{opt.sublabel}</span>
                )}
              </div>
              {opt.value === value && (
                <i className="bi bi-check2 sb-check-icon" />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
