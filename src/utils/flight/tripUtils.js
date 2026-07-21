export const toBarTripType = (tripType) => {
  if (tripType === "oneway") return "one-way";

  if (tripType === "round") return "round-trip";

  if (
    tripType === "multi" ||
    tripType === "multicity" ||
    tripType === "multi-city"
  ) {
    return "multi-city";
  }

  return tripType || "round-trip";
};

export const toAppTripType = (tripType) => {
  if (tripType === "one-way") return "oneway";

  if (tripType === "round-trip") return "round";

  if (tripType === "multi-city") return "multi";

  return tripType || "oneway";
};
