export default function SwapButton({ onClick, className = "fsb-swap-btn" }) {
  return (
    <button
      className={className}
      onClick={onClick}
      aria-label="Swap cities"
      type="button"
    >
      <i className="bi bi-arrow-left-right" />
    </button>
  );
}
