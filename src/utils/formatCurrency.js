/**
 * formatCurrency.js
 * ------------------------------------------------------------------
 * Locale-aware INR formatter (Indian digit grouping, no decimals).
 * Centralised so every price displayed in the app is consistent.
 */ 
 
const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/**
 * @param {number} amount
 * @returns {string} formatted currency string, e.g. "₹18,999"
 */
export function formatINR(amount) {
  return inrFormatter.format(amount);
}
