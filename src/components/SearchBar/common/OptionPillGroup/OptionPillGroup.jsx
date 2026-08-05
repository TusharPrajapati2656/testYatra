const DEFAULT_CLASS_NAMES = {
  row: "fsb-trip-row",
  label: "common-radio-label",
  activeLabel: "common-radio-active",
  dot: "common-option-dot",
  hiddenInput: "common-radio-hidden",
};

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
