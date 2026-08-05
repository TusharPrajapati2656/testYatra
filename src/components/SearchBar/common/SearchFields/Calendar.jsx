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

export default function Calendar({ selectedDate, onDateSelect, minDate, months = 2 }) {
  const [currentMonth, setCurrentMonth] = useState(
    new Date(selectedDate || Date.now()),
  );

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
                `}
                onClick={(e) => {
                  e.stopPropagation();

                  handleClick(date);
                }}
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
    <div className="fsb-calendar">
      <div className="fsb-calendar-header">
        <button onClick={previousMonth}>
          <i className="bi bi-chevron-left" />
        </button>

        <span>Select travel date</span>

        <button onClick={nextMonth}>
          <i className="bi bi-chevron-right" />
        </button>
      </div>

      <div 
        className="fsb-calendar-months" 
        style={{ gridTemplateColumns: `repeat(${months}, 1fr)` }}
      >
        {renderMonth(currentMonth)}

        {months >= 2 && renderMonth(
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
