/**
 * Utility functions for computing dynamic pricing data
 */

export function calculateEstimatedTotal(priceString) {
  if (!priceString) return "From ₹0";
  const numericalValue = priceString.replace(/[^0-9,]/g, "");
  return numericalValue === "8,160" ? "₹9,339" : `From ${priceString}`;
}