const DEFAULT_CLASS_NAMES = {
  row: "fsb-trip-row",
  label: "common-radio-label",
  activeLabel: "common-radio-active",
  dot: "common-option-dot",
  hiddenInput: "common-radio-hidden",
};

/**
 * Generic "row of radio pills with a dot indicator" control — replaces four
 * separate implementations (Flight's TripTypeSelector, Hotel's room-type
 * toggle, Cab's trip-type row, Package's package-type row).
 *
 * All four originals turned out to have a broken or entirely missing dot
 * indicator (wrong class names, or no matching CSS at all — see
 * ANALYSIS.md §4 / the follow-up audit). Rather than reproduce four
 * variants of the same bug, this renders one corrected version, styled
 * once in common.css (`.common-option-dot`, `.common-radio-hidden`), based
 * on what Hotel's CSS was clearly already trying to do.
 */
export default function OptionPillGroup({
  options,
  value,
  onChange,
  name,
  ariaLabel,
  getKey = (option) => option.key ?? option.id,
  getLabel = (option) => option.label,
  getOptionValue = (option) => option.key ?? option.id,
  classNames,
}) {
  const cx = { ...DEFAULT_CLASS_NAMES, ...classNames };

  return (
    <div
      className={cx.row}
      role={ariaLabel ? "radiogroup" : undefined}
      aria-label={ariaLabel}
    >
      {options.map((option) => {
        const optionValue = getOptionValue(option);
        const active = value === optionValue;

        return (
          <label
            key={getKey(option)}
            className={`${cx.label} ${active ? cx.activeLabel : ""}`}
          >
            <input
              type="radio"
              name={name}
              className={cx.hiddenInput}
              checked={active}
              onChange={() => onChange(optionValue)}
            />
            <span className={cx.dot} />
            {getLabel(option)}
          </label>
        );
      })}
    </div>
  );
}
