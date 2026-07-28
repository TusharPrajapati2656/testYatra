export const FARE_TYPES = ["Regular", "Student", "Senior Citizen", "Corporate"];

// Shown in a tooltip next to each Fare Type option (like MMT) so travellers
// know the eligibility, required proof, and benefit before picking a
// discounted fare.
export const FARE_TYPE_INFO = {
  Regular:
    "Standard published fares with no special eligibility criteria — open to every traveller, no ID or proof needed at check-in.",
  Student:
    "Up to 10% off the base fare plus 2 kg extra check-in baggage, for full-time students aged 12–33 years. Carry a valid, currently-dated student/college ID at airport check-in — bookings without it may be charged the fare difference.",
  "Senior Citizen":
    "Discounted fares (typically 6–8% off the base fare) for passengers aged 60 years and above on the date of travel. A valid government photo ID showing date of birth (Aadhaar, passport, PAN, voter ID) is mandatory at check-in.",
  Corporate:
    "Negotiated fares for registered business travellers, often bundled with free date changes and priority check-in on select airlines. Requires a valid company ID or GSTIN linked to the booking; exact fare and inclusions vary by airline.",
};
