import CabTripSection from "./CabTripSection";

export default function HotelStaySection({ checkInDate, checkOutDate, nights, hotelAddress }) {
  return (
    <CabTripSection
      trip={{
        from: hotelAddress || "Pickup Location",
        to: "Destination",
        pickupDate: checkInDate || "30 Jul 2026",
        pickupTime: "06:00 AM",
        type: `${nights || 1} Night Stay`,
        distance: "~200 KM",
        duration: "~3 hrs",
      }}
    />
  );
}