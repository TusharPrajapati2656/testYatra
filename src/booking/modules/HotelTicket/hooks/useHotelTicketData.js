import { useState, useEffect, useMemo } from "react";
import {
  FALLBACK_HOTEL,
  FALLBACK_ROOM,
  FALLBACK_GUEST,
  FALLBACK_CONTACT,
  DEFAULT_CHECK_IN,
  DEFAULT_CHECK_OUT,
  DEFAULT_TOTAL,
  CHECKOUT_STORAGE_KEY,
} from "../constants";
import {
  formatDate,
  formatPaidAt,
  resolveHotelImage,
  resolveHotelAddress,
  buildOccupancyLabel,
  generateBookingId,
  generateConfirmationNo,
} from "../helpers";

export function useHotelTicketData({ booking, search, guest, contact }) {
  const [checkoutData, setCheckoutData] = useState(null);

  useEffect(() => {
    const stored = sessionStorage.getItem(CHECKOUT_STORAGE_KEY);
    if (!stored) return;
    try {
      setCheckoutData(JSON.parse(stored));
    } catch (err) {
      console.error("Failed to parse guest checkout session", err);
    }
  }, []);

  const hotel = booking?.hotel || FALLBACK_HOTEL;
  const room = booking?.room || FALLBACK_ROOM;
  const searchData = booking?.searchDetails || search || {};

  const primaryGuest =
    checkoutData?.primaryGuest || guest || FALLBACK_GUEST;

  const contactInfo =
    checkoutData?.contact || contact || FALLBACK_CONTACT;

  const nights = booking?.nights || checkoutData?.pricing?.nights || 1;
  const roomsCount = searchData.rooms || checkoutData?.pricing?.rooms || 1;
  const adults = searchData.adults || 2;
  const children = searchData.children || 0;

  const bookingId = useMemo(
    () => booking?.bookingId || booking?.id || generateBookingId(),
    [booking?.bookingId, booking?.id],
  );

  const hotelConfirmationNo = useMemo(
    () => booking?.hotelConfirmationNo || generateConfirmationNo(),
    [booking?.hotelConfirmationNo],
  );

  const paymentDate = formatPaidAt(booking?.paidAt);
  const totalPaid =
    booking?.total || checkoutData?.pricing?.grandTotal || DEFAULT_TOTAL;
  const paymentMode = checkoutData?.paymentMethod
    ? String(checkoutData.paymentMethod).toUpperCase()
    : "UPI / ONLINE";

  const checkInDate = formatDate(searchData.checkIn || DEFAULT_CHECK_IN);
  const checkOutDate = formatDate(searchData.checkOut || DEFAULT_CHECK_OUT);

  const hotelImage = resolveHotelImage(hotel);
  const hotelAddress = resolveHotelAddress(hotel);

  const guestPhone = `${contactInfo.countryCode || "+91"} ${
    contactInfo.phone || hotel.contactNumber || "—"
  }`;
  const guestEmail = contactInfo.email || hotel.email || "—";

  const occupancyLabel = buildOccupancyLabel({
    adults,
    children,
    roomsCount,
  });

  const additionalGuests = checkoutData?.additionalGuests ?? [];

  return {
    hotel,
    room,
    primaryGuest,
    additionalGuests,
    guestPhone,
    guestEmail,
    hotelImage,
    hotelAddress,
    nights,
    checkInDate,
    checkOutDate,
    occupancyLabel,
    bookingId,
    hotelConfirmationNo,
    paymentDate,
    paymentMode,
    totalPaid,
  };
}