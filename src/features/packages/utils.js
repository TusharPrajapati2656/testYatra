export const formatPackagePrice = (price) => {
  return price ? `₹${price.toFixed(2)}` : 'N/A';
};
