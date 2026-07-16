import "./OutlineButton.css";

/**
 * Shared outlined button (`vl-outline-button`) reused across the page
 * (e.g. "View details", "Visa assistant").
 */
export default function OutlineButton({
  children,
  className = "",
  type = "button",
  ...buttonProps
}) {
  return (
    <button
      className={`vl-outline-button ${className}`.trim()}
      type={type}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
