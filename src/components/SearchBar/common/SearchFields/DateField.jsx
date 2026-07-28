import Calendar from "./Calendar";
import { formatDateDDMMYYYY } from "../../utils/dateHelpers";

const DEFAULT_CLASS_NAMES = {
  cell: "common-field-cell fsb-date-cell",
  inner: "common-field-inner fsb-date-label",
  label: "common-field-label",
  value: "common-big-city",
  subtitle: "common-sub-city",
  addLabel: "fsb-add-date",
  dropdown: "fsb-dropdown fsb-calendar-dropdown",
};

/**
 * Date-trigger cell + Calendar popup. classNames default to Flight's
 * existing markup; `className` keeps working exactly as before as an extra
 * modifier appended to the cell (Flight uses it for the disabled
 * return-date state). Hotel/Cab/Package pass `classNames` to fully swap in
 * their own look.
 */
export default function DateField({
  label,
  value,
  subtitle,
  placeholder,
  showCalendar,
  setShowCalendar,
  onDateSelect,
  minDate,
  fieldRef,
  disabled = false,
  onDisabledClick,
  formatter = formatDateDDMMYYYY,
  className = "",
  classNames,
}) {
  const cx = { ...DEFAULT_CLASS_NAMES, ...classNames };

  return (
    <div
      ref={fieldRef}
      className={`${cx.cell} ${className}`.trim()}
      onClick={() => {
        if (disabled) {
          onDisabledClick?.();
          return;
        }
        setShowCalendar((v) => !v);
      }}
    >
      <div className={cx.inner}>
        <div className={cx.label}>{label}</div>

        {value ? (
          <>
            <div className={cx.value}>
              {formatter ? formatter(value) : value}
            </div>
            {subtitle && <div className={cx.subtitle}>{subtitle}</div>}
          </>
        ) : (
          <>
            <div className={cx.addLabel}>{placeholder}</div>
            <div className={cx.subtitle}>{subtitle}</div>
          </>
        )}
      </div>

      {showCalendar && !disabled && (
        <div className={cx.dropdown}>
          <Calendar
            selectedDate={value}
            onDateSelect={onDateSelect}
            minDate={minDate}
          />
        </div>
      )}
    </div>
  );
}
