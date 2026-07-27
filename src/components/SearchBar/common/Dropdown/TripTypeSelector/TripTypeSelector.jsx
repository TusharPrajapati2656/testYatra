import OptionPillGroup from "../../OptionPillGroup";

const OPTIONS = [
  { id: "one-way", label: "One Way" },
  { id: "round-trip", label: "Round Trip" },
  { id: "multi-city", label: "Multi City" },
];

/**
 * Flight's trip-type selector, now a thin wrapper around the shared
 * OptionPillGroup. External props (tripType, handleTripType) unchanged.
 */
export default function TripTypeSelector({ tripType, handleTripType }) {
  return (
    <OptionPillGroup
      options={OPTIONS}
      value={tripType}
      onChange={handleTripType}
      name="tripType"
      ariaLabel="Trip type"
      getKey={(option) => option.id}
      getOptionValue={(option) => option.id}
    />
  );
}
