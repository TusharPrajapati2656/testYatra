// src/utils/flight/dateUtils.js

export const formatISODate = (date) => {
  const d = new Date(date);

  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(d.getDate()).padStart(2, "0")}`;
};

export const addDays = (dateValue, days) => {
  const d = new Date(`${dateValue}T00:00:00`);

  d.setDate(d.getDate() + days);

  return formatISODate(d);
};

export const addMonths = (dateValue, months) => {
  const d = new Date(`${dateValue}T00:00:00`);

  d.setMonth(d.getMonth() + months);

  return formatISODate(d);
};

export const getToday = () => formatISODate(new Date());

export const getMonthDays = (date) => {
  const year = date.getFullYear();

  const month = date.getMonth();

  const firstDay = new Date(year, month, 1).getDay();

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const dates = [];

  for (let i = 0; i < firstDay; i++) {
    dates.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    dates.push(day);
  }

  return dates;
};
