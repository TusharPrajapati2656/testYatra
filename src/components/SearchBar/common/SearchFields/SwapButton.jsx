/**
 * `disabled` and `ariaLabel` are new (Cab needs disabled-while-renting;
 * Cab's original aria-label text also differs from Flight/Package's). Both
 * default to the previous behavior — enabled, "Swap cities" — so existing
 * callers are unaffected.
 */
export default function SwapButton({
  onClick,
  className = "fsb-swap-btn",
  disabled = false,
  ariaLabel = "Swap cities",
}) {
  return (
    <button
      className={className}
      onClick={onClick}
      aria-label={ariaLabel}
      type="button"
      disabled={disabled}
    >
      <i className="bi bi-arrow-left-right" />
    </button>
  );
}
