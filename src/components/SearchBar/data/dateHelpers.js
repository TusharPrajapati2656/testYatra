/**
 * Formats a date string (e.g., "2026-06-01" or Date object) into a display format like "1 Jun' 26".
 * @param {string | Date} dateInput - Date string or object to format.
 * @returns {string} Formatted date string.
 */
export const formatDisplayDate = (dateInput) => {
  if (!dateInput) return '';

  const date = new Date(dateInput);

  if (isNaN(date.getTime())) {
    return String(dateInput);
  }

  const day = date.getDate();
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const month = monthNames[date.getMonth()];
  const shortYear = String(date.getFullYear()).slice(-2);

  return `${day} ${month}' ${shortYear}`;
};

/**
 * Calculates the total nights between check-in and check-out dates.
 * @param {string | Date} checkIn 
 * @param {string | Date} checkOut 
 * @returns {number}
 */
export const calculateNights = (checkIn, checkOut) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays || 1;
};