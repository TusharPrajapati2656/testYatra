import { useEffect, useState } from "react";

const formatISODate = (date) => {
  const d = new Date(date);

  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(d.getDate()).padStart(2, "0")}`;
};

const getToday = () => formatISODate(new Date());

const getMonthDays = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();

  const firstDay = new Date(year, month, 1).getDay();

  const totalDays = new Date(year, month + 1, 0).getDate();

  const dates = [];

  for (let i = 0; i < firstDay; i++) dates.push(null);

  for (let day = 1; day <= totalDays; day++) dates.push(day);

  return dates;
};

export default function Calendar({ selectedDate, onDateSelect, minDate, rangeStart }) {
  const [currentMonth, setCurrentMonth] = useState(
    new Date(selectedDate || Date.now()),
  );

  // Round-trip return calendar: while hovering a date, preview the range
  // from `rangeStart` (the departure date) up to whatever's hovered —
  // falls back to the already-selected date once the pointer leaves.
  const [hoveredDate, setHoveredDate] = useState(null);
  const rangeEnd = hoveredDate || selectedDate;

  const isInRange = (date) => {
    if (!rangeStart || !rangeEnd || rangeStart === rangeEnd) return false;

    const d = new Date(`${date}T00:00:00`);
    const start = new Date(`${rangeStart}T00:00:00`);
    const end = new Date(`${rangeEnd}T00:00:00`);
    const lo = start <= end ? start : end;
    const hi = start <= end ? end : start;

    return d > lo && d < hi;
  };

  useEffect(() => {
    if (selectedDate) {
      setCurrentMonth(new Date(selectedDate));
    }
  }, [selectedDate]);

  const previousMonth = (e) => {
    e.stopPropagation();

    setCurrentMonth(
      (month) => new Date(month.getFullYear(), month.getMonth() - 1, 1),
    );
  };

  const nextMonth = (e) => {
    e.stopPropagation();

    setCurrentMonth(
      (month) => new Date(month.getFullYear(), month.getMonth() + 1, 1),
    );
  };

  const isDisabled = (date) => {
    if (!minDate) return false;

    return new Date(`${date}T00:00:00`) < new Date(`${minDate}T00:00:00`);
  };

  const handleClick = (date) => {
    if (isDisabled(date)) return;

    onDateSelect(date);
  };

  const renderMonth = (monthDate) => {
    const year = monthDate.getFullYear();

    const month = monthDate.getMonth();

    const today = getToday();

    return (
      <div className="fsb-calendar-month">
        <div className="fsb-calendar-title">
          {monthDate.toLocaleString("default", { month: "long" })} {year}
        </div>

        <div className="fsb-calendar-weekdays">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        <div className="fsb-calendar-grid">
          {getMonthDays(monthDate).map((day, index) => {
            if (!day) return <div key={index} className="fsb-calendar-empty" />;

            const date = `${year}-${String(month + 1).padStart(
              2,
              "0",
            )}-${String(day).padStart(2, "0")}`;

            return (
              <button
                key={date}
                className={`fsb-calendar-day
                    ${selectedDate === date ? "fsb-selected" : ""}
                    ${today === date ? "fsb-today" : ""}
                    ${isDisabled(date) ? "fsb-disabled" : ""}
                    ${rangeStart === date ? "fsb-range-start" : ""}
                    ${isInRange(date) ? "fsb-in-range" : ""}
                `}
                onClick={(e) => {
                  e.stopPropagation();

                  handleClick(date);
                }}
                onMouseEnter={() => setHoveredDate(date)}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="fsb-calendar" onMouseLeave={() => setHoveredDate(null)}>
      <div className="fsb-calendar-header">
        <button onClick={previousMonth}>
          <i className="bi bi-chevron-left" />
        </button>

        <span>Select travel date</span>

        <button onClick={nextMonth}>
          <i className="bi bi-chevron-right" />
        </button>
      </div>

      <div className="fsb-calendar-months">
        {renderMonth(currentMonth)}

        {renderMonth(
          new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1),
        )}
      </div>

      <div className="fsb-calendar-footer">
        <button onClick={() => handleClick(getToday())}>Today</button>

        <span>
          {selectedDate
            ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-IN", {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "Pick a date"}
        </span>
      </div>
    </div>
  );
}
