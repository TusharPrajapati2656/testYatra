import Calendar from "./Calendar";
import { formatDateDDMMYYYY } from "../../utils/dateHelpers";
import calendarIcon from "../../../../assets/icons/calendar.png";

const DEFAULT_CLASS_NAMES = {
  cell: "common-field-cell fsb-date-cell",
  inner: "common-field-inner fsb-date-label",
  label: "common-field-label",
  value: "common-big-city",
  subtitle: "common-sub-city",
  addLabel: "fsb-add-date",
  dropdown: "fsb-dropdown fsb-calendar-dropdown",
};

export default function DateField({
  label,
  value,
  subtitle,
  placeholder,
  showCalendar,
  setShowCalendar,
  onDateSelect,
  minDate,
  startDate,
  endDate,
  fieldRef,
  disabled = false,
  onDisabledClick,
  formatter = formatDateDDMMYYYY,
  className = "",
  classNames,
  icon = calendarIcon,
  CalendarComponent = Calendar,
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
        <div className={cx.label}>
          {icon && (
            <span className="common-field-icon">
              {typeof icon === "string" ? (
                <img src={icon} alt="" className="common-field-icon-img" />
              ) : (
                icon
              )}
            </span>
          )}
          <span>{label}</span>
        </div>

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
          <CalendarComponent
            selectedDate={value}
            onDateSelect={onDateSelect}
            minDate={minDate}
            startDate={startDate}
            endDate={endDate}
          />
        </div>
      )}
    </div>
  );
}
