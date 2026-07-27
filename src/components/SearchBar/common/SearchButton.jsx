const DEFAULT_CLASS_NAMES = {
  wrapper: "common-searching-btn",
  button: "fsb-search-btn",
  icon: "fsb-search-icon",
};

/**
 * Shared search-submit button. Moved out of common/FareSection (Flight-only)
 * since Hotel/Cab/Package need the identical structure with their own
 * label/classnames. `label` defaults to Flight's current text; classNames
 * default to Flight's current markup, so Flight's own call site (via
 * FareSection) is unaffected.
 */
export default function SearchButton({ onSearch, label = "Search Flights", classNames }) {
  const cx = { ...DEFAULT_CLASS_NAMES, ...classNames };

  return (
    <div className={cx.wrapper}>
      <button className={cx.button} type="button" onClick={onSearch}>
        <i className={`bi bi-search ${cx.icon}`} aria-hidden="true" />
        {label}
      </button>
    </div>
  );
}
