import Calendar from "./Calendar";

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
  formatter,
  className = "",
}) {
  return (
    <div
      ref={fieldRef}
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
        <div className="fsb-dropdown fsb-calendar-dropdown">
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
