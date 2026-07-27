/**
 * Shared date utility for the new hooks (useHotelSearch, useCabSearch,
 * usePackageSearch).
 *
 * Only `toISODateString` is here. It was verified to be the *exact* same
 * algorithm implemented three separate times in the original code — Hotel's
 * inline checkout-advance template, Cab's `toISODate`, and Package's
 * `formatISODate` all do the identical getFullYear/getMonth/getDate +
 * padStart conversion. That's genuine duplication, safe to share.
 *
 * The "pretty" display formatters (e.g. Hotel's formatDate/getMonthDayName,
 * Cab's formatDisplayDate, Package's formatDisplayDate/formatShortDate)
 * were deliberately NOT consolidated here even though they look similar —
 * they parse dates differently (some via `new Date(val)`, some via
 * `new Date(val + "T00:00:00")`) and use different month-name strategies
 * (array lookup vs toLocaleString). Merging them would silently change
 * which calendar day shows in some timezones for at least one page. Each
 * hook keeps its own version, extracted verbatim from the original file.
 */
export const toISODateString = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
