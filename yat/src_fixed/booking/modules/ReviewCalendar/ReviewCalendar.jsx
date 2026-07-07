import { useState } from "react";
import "./ReviewCalendar.css";

export default function ReviewCalendar({ selectedDate, onDateSelect, maxDate }) {
  const initial = selectedDate || "1995-01-01";
  const [currentMonth, setCurrentMonth] = useState(new Date(`${initial}T00:00:00`));
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const max = new Date(`${maxDate}T00:00:00`);

  const formatValue = (day) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const isDisabled = (day) => new Date(`${formatValue(day)}T00:00:00`) > max;
  const dates = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const maxYear = max.getFullYear();
  const years = Array.from({ length: 100 }, (_, index) => maxYear - index);
  const months = Array.from({ length: 12 }, (_, index) =>
    new Date(2000, index, 1).toLocaleString("default", { month: "short" }),
  );

  return (
    <div className="sb-review-calendar">
      <div className="sb-review-calendar-head">
        <button
          type="button"
          onClick={() =>
            setCurrentMonth(
              (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
            )
          }
          aria-label="Previous month"
        >
          <i className="bi bi-chevron-left" />
        </button>
        <div className="sb-calendar-selects">
          <select
            value={month}
            onChange={(e) =>
              setCurrentMonth(new Date(year, Number(e.target.value), 1))
            }
          >
            {months.map((label, index) => (
              <option key={label} value={index}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) =>
              setCurrentMonth(new Date(Number(e.target.value), month, 1))
            }
          >
            {years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() =>
            setCurrentMonth(
              (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
            )
          }
          aria-label="Next month"
        >
          <i className="bi bi-chevron-right" />
        </button>
      </div>
      <div className="sb-review-calendar-week">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="sb-review-calendar-grid">
        {dates.map((day, index) =>
          day ? (
            <button
              type="button"
              key={index}
              disabled={isDisabled(day)}
              className={selectedDate === formatValue(day) ? "selected" : ""}
              onClick={() => onDateSelect(formatValue(day))}
            >
              {day}
            </button>
          ) : (
            <span key={index} />
          ),
        )}
      </div>
    </div>
  );
}
