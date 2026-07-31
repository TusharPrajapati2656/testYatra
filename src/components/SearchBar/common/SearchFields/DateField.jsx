import Calendar from "./Calendar";
import useFieldFloating from "../useFieldFloating";

export default function DateField({
  label,
  value,
  subtitle,
  placeholder,
  showCalendar,
  setShowCalendar,
  onDateSelect,
  minDate,
  rangeStart,
  fieldRef,
  disabled = false,
  onDisabledClick,
  formatter,
  className = "",
}) {
  const { referenceRef, floatingRef, floatingStyles } = useFieldFloating(fieldRef);

  return (
    <div
      ref={referenceRef}
      className={`common-field-cell fsb-date-cell ${className}`}
      onClick={() => {
        if (disabled) {
          onDisabledClick?.();
          return;
        }
        setShowCalendar((v) => !v);
      }}
    >
      <div className="common-field-inner fsb-date-label">
        <div className="fsb-field-label">{label}</div>

        {value ? (
          <>
            <div className="fsb-big-city">
              {formatter ? formatter(value) : value}
            </div>

            {subtitle && <div className="fsb-sub-city">{subtitle}</div>}
          </>
        ) : (
          <>
            <div className="fsb-add-date">{placeholder}</div>

            <div className="fsb-sub-city">{subtitle}</div>
          </>
        )}
      </div>

      {showCalendar && !disabled && (
        <div
          ref={floatingRef}
          style={floatingStyles}
          className="fsb-dropdown fsb-calendar-dropdown"
        >
          <Calendar
            selectedDate={value}
            onDateSelect={onDateSelect}
            minDate={minDate}
            rangeStart={rangeStart}
          />
        </div>
      )}
    </div>
  );
}
