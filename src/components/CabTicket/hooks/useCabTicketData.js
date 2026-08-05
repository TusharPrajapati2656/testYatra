import { useState, useEffect, useMemo } from "react";
import {
  FALLBACK_CAB,
  FALLBACK_DRIVER,
  FALLBACK_TRIP,
  FALLBACK_RIDER,
  FALLBACK_FARE,
  DEFAULT_TOTAL,
  CHECKOUT_STORAGE_KEY,
} from "../constants";
import {
  formatPaidAt,
  generateCabBookingId,
  generateCabConfirmationNo,
  generateStartOtp,
} from "../helpers";

export function useCabTicketData({ cabBooking, cabSearch, rider, confirmation, booking, search, guest, contact }) {
  const [checkoutData, setCheckoutData] = useState(null);

  useEffect(() => {
    const stored = sessionStorage.getItem(CHECKOUT_STORAGE_KEY);
    if (!stored) return;
    try {
      setCheckoutData(JSON.parse(stored));
    } catch (err) {
      console.error("Failed to parse cab rider checkout session", err);
    }
  }, []);

  const searchData = cabSearch || search || booking?.searchDetails || {};
  const realCab = cabBooking?.cab || booking?.cab;

  const cab = {
    ...FALLBACK_CAB,
    category: realCab?.type || realCab?.category || FALLBACK_CAB.category,
    model: realCab?.model || FALLBACK_CAB.model,
    seats: realCab?.seats || FALLBACK_CAB.seats,
    ac: realCab?.ac ?? FALLBACK_CAB.ac,
    luggage: realCab?.luggage || FALLBACK_CAB.luggage,
    numberPlate: realCab?.numberPlate || FALLBACK_CAB.numberPlate,
    startOtp: realCab?.startOtp || generateStartOtp(),
  };

  const driver = {
    ...FALLBACK_DRIVER,
    name: cabBooking?.driver?.name || FALLBACK_DRIVER.name,
    phone: cabBooking?.driver?.phone || FALLBACK_DRIVER.phone,
    rating: cabBooking?.driver?.rating || FALLBACK_DRIVER.rating,
    trips: cabBooking?.driver?.trips || FALLBACK_DRIVER.trips,
  };

  const trip = {
    ...FALLBACK_TRIP,
    type: searchData.tripType || FALLBACK_TRIP.type,
    from: searchData.pickup || searchData.from || FALLBACK_TRIP.from,
    to: searchData.drop || searchData.to || FALLBACK_TRIP.to,
    pickupDate: searchData.pickupDate || FALLBACK_TRIP.pickupDate,
    pickupTime: searchData.pickupTime || FALLBACK_TRIP.pickupTime,
    distance: cabBooking?.trip?.distance || FALLBACK_TRIP.distance,
    duration: cabBooking?.trip?.duration || FALLBACK_TRIP.duration,
  };

  const riderInfo = {
    ...FALLBACK_RIDER,
    name: rider?.name || guest?.name || (guest?.first ? `${guest.first} ${guest.last || ""}` : null) || checkoutData?.rider?.name || FALLBACK_RIDER.name,
    phone: rider?.phone || contact?.phone || checkoutData?.rider?.phone || FALLBACK_RIDER.phone,
    email: rider?.email || contact?.email || checkoutData?.rider?.email || FALLBACK_RIDER.email,
  };

  const fare = {
    ...FALLBACK_FARE,
    total: confirmation?.amount || cabBooking?.fare?.total || FALLBACK_FARE.total,
    paid: confirmation?.amount || cabBooking?.fare?.paid || FALLBACK_FARE.paid,
  };

  const bookingId = useMemo(
    () => confirmation?.bookingId || confirmation?.referenceId || cabBooking?.bookingId || generateCabBookingId(),
    [confirmation?.bookingId, confirmation?.referenceId, cabBooking?.bookingId]
  );

  const cabConfirmationNo = useMemo(
    () => confirmation?.confirmationNo || generateCabConfirmationNo(),
    [confirmation?.confirmationNo]
  );

  const paymentDate = formatPaidAt(confirmation?.paidAt || cabBooking?.paidAt);
  const totalPaid = fare.paid || DEFAULT_TOTAL;
  const paymentMode = confirmation?.paymentMode || checkoutData?.paymentMethod || "Online (UPI)";

  return {
    cab,
    driver,
    trip,
    rider: riderInfo,
    fare,
    bookingId,
    cabConfirmationNo,
    paymentDate,
    paymentMode,
    totalPaid,

    // Hotel aliases for backward compatibility
    hotel: { name: cab.model, address: trip.from, city: trip.to, contactNumber: driver.phone, email: riderInfo.email },
    room: { name: cab.category, mealType: "AC Cab" },
    primaryGuest: { title: "Mr", first: riderInfo.name, last: "" },
    additionalGuests: [],
    guestPhone: riderInfo.phone,
    guestEmail: riderInfo.email,
    hotelImage: "",
    hotelAddress: trip.from,
    nights: 1,
    checkInDate: trip.pickupDate,
    checkOutDate: trip.pickupDate,
    occupancyLabel: `${trip.type}`,
    hotelConfirmationNo: cabConfirmationNo,
  };
}
