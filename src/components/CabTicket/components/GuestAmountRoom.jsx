import CabDriverSection from "./CabDriverSection";

export default function GuestAmountRoom({ primaryGuest, room }) {
  return (
    <CabDriverSection
      cab={{
        category: room?.name || "Sedan",
        model: "Maruti Suzuki Dzire or Similar",
        seats: 4,
        ac: true,
        luggage: "2 Medium Bags",
        startOtp: "7284",
      }}
      driver={{
        name: "Rajesh Kumar",
        phone: "+91 99887 76655",
        rating: "4.8",
        trips: "1,240",
      }}
      rider={{
        name: `${primaryGuest?.title || "Mr"} ${primaryGuest?.first || "Guest"} ${primaryGuest?.last || ""}`.trim(),
        phone: "+91 98765 43210",
        email: "guest@yatrab2b.com",
      }}
    />
  );
}
