import { useState, useEffect, useMemo } from "react";
import {
  FALLBACK_HOTEL,
  FALLBACK_ROOM,
  FALLBACK_GUEST,
  FALLBACK_CONTACT,
  FALLBACK_PRICING,
  FALLBACK_GST,
  DEFAULT_CHECK_IN,
  DEFAULT_CHECK_OUT,
  DEFAULT_TOTAL,
  CHECKOUT_STORAGE_KEY,
  COMPANY,
  TERMS,
} from "../constants";
import {
  formatDate,
  formatPaidAt,
  resolveHotelImage,
  resolveHotelAddress,
  buildOccupancyLabel,
  generateBookingId,
  generateConfirmationNo,
  generateVoucherNo,
  generateInvoiceNo,
  buildGuestName,
  buildQrPayload,
  qrImageUrl,
  persistVoucherDoc,
  loadVoucherDoc,
} from "../helpers";

export function useHotelTicketData({
  booking,
  search,
  guest,
  contact,
  viewMode = "customer",
}) {
  const [checkoutData, setCheckoutData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    try {
      const stored = sessionStorage.getItem(CHECKOUT_STORAGE_KEY);
      if (stored) {
        setCheckoutData(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Failed to parse guest checkout session", err);
      setError("Unable to restore checkout session data.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const bookingId = useMemo(
    () => booking?.bookingId || booking?.id || generateBookingId(),
    [booking?.bookingId, booking?.id],
  );

  const savedDoc = useMemo(
    () => (bookingId ? loadVoucherDoc(bookingId) : null),
    [bookingId],
  );

  const hotel =
    booking?.hotel ||
    checkoutData?.hotel ||
    checkoutData?.selectedHotel ||
    checkoutData?.hotelDetails ||
    savedDoc?.hotel ||
    FALLBACK_HOTEL;
  const room = booking?.room || checkoutData?.room || FALLBACK_ROOM;
  const searchData = booking?.searchDetails || checkoutData?.searchDetails || search || {};
  const pricingSrc =
    booking?.pricing || checkoutData?.pricing || FALLBACK_PRICING;

  const primaryGuest =
    checkoutData?.primaryGuest || guest || FALLBACK_GUEST;
  const contactInfo =
    checkoutData?.contact || contact || FALLBACK_CONTACT;

  const nights =
    booking?.nights || pricingSrc.nights || checkoutData?.pricing?.nights || 1;
  const roomsCount =
    searchData.rooms || pricingSrc.rooms || checkoutData?.pricing?.rooms || 1;
  const adults = searchData.adults || 2;
  const children = searchData.children || 0;

  const hotelConfirmationNo = useMemo(
    () => booking?.hotelConfirmationNo || generateConfirmationNo(),
    [booking?.hotelConfirmationNo],
  );

  const voucherNo = useMemo(
    () => booking?.voucherNo || generateVoucherNo(bookingId),
    [booking?.voucherNo, bookingId],
  );

  const invoiceNo = useMemo(
    () => booking?.invoiceNo || generateInvoiceNo(bookingId),
    [booking?.invoiceNo, bookingId],
  );

  const bookingDate = formatPaidAt(booking?.bookedAt || booking?.paidAt);
  const paymentDate = formatPaidAt(booking?.paidAt);

  const baseFare = Number(pricingSrc.baseFare ?? pricingSrc.base ?? 9800);
  const taxes = Number(pricingSrc.taxes ?? pricingSrc.tax ?? 1764);
  const discount = Number(pricingSrc.discount ?? 0);
  const agentMargin = Number(
    pricingSrc.agentMargin ?? pricingSrc.margin ?? FALLBACK_PRICING.agentMargin,
  );
  const netFare = Number(
    pricingSrc.netFare ?? baseFare + taxes - discount,
  );
  const grandTotal = Number(
    booking?.total ??
      pricingSrc.grandTotal ??
      checkoutData?.pricing?.grandTotal ??
      DEFAULT_TOTAL,
  );
  const sellingPrice = Number(
    pricingSrc.sellingPrice ?? grandTotal,
  );

  const paymentMode = checkoutData?.paymentMethod
    ? String(checkoutData.paymentMethod).toUpperCase()
    : booking?.paymentMethod || "UPI / ONLINE";

  const checkInRaw = searchData.checkIn || DEFAULT_CHECK_IN;
  const checkOutRaw = searchData.checkOut || DEFAULT_CHECK_OUT;
  const checkInDate = formatDate(checkInRaw);
  const checkOutDate = formatDate(checkOutRaw);

  const hotelImage = resolveHotelImage(hotel);
  const hotelAddress = resolveHotelAddress(hotel);

  const guestPhone = `${contactInfo.countryCode || "+91"} ${
    contactInfo.phone || "—"
  }`;
  const guestEmail = contactInfo.email || "—";
  const hotelPhone =
    hotel?.contactNumber ||
    hotel?.phone ||
    hotel?.mobile ||
    hotel?.telephone ||
    hotel?.contactPhone ||
    hotel?.hotelPhone ||
    checkoutData?.contactNumber ||
    checkoutData?.hotelPhone ||
    FALLBACK_HOTEL.contactNumber;

  const hotelEmail =
    hotel?.email ||
    hotel?.contactEmail ||
    hotel?.supportEmail ||
    hotel?.hotelEmail ||
    checkoutData?.email ||
    checkoutData?.hotelEmail ||
    FALLBACK_HOTEL.email;
  const emergencyContact =
    hotel.emergencyContact || hotel.contactNumber || COMPANY.phoneDisplay;

  const occupancyLabel = buildOccupancyLabel({
    adults,
    children,
    roomsCount,
  });

  const additionalGuests = checkoutData?.additionalGuests ?? [];
  const leadGuestName = buildGuestName(primaryGuest);
  const customerName =
    booking?.customerName ||
    checkoutData?.agencyName ||
    leadGuestName;

  const bookingStatus = booking?.status || "Confirmed";
  const confirmationStatus =
    booking?.confirmationStatus || "Hotel Confirmed";
  const supplierName =
    booking?.supplierName || hotel.supplierName || null;
  const specialRequests =
    checkoutData?.specialRequests ||
    booking?.specialRequests ||
    "";

  const cancellationPolicy =
    booking?.cancellationPolicy ||
    hotel.cancellationPolicy ||
    FALLBACK_HOTEL.cancellationPolicy;

  const gst = {
    ...FALLBACK_GST,
    ...(booking?.gst || {}),
  };

  const qrPayload = useMemo(
    () =>
      buildQrPayload({
        bookingId,
        voucherNo,
        checkIn: checkInRaw,
        hotelName: hotel.name,
      }),
    [bookingId, voucherNo, checkInRaw, hotel.name],
  );

  const qrUrl = useMemo(() => qrImageUrl(qrPayload, 128), [qrPayload]);

  const documentMeta = useMemo(
    () => ({
      bookingId,
      voucherNo,
      invoiceNo,
      hotelConfirmationNo,
      bookingDate,
      paymentDate,
      bookingStatus,
      confirmationStatus,
      viewMode,
      customerName,
      leadGuestName,
      guestPhone,
      guestEmail,
      hotel: {
        name: hotel.name,
        address: hotelAddress,
        phone: hotelPhone,
        email: hotelEmail,
        starRating: hotel.starRating,
        emergencyContact,
      },
      stay: {
        checkIn: checkInDate,
        checkOut: checkOutDate,
        checkInRaw,
        checkOutRaw,
        nights,
        rooms: roomsCount,
        adults,
        children,
        occupancyLabel,
        roomType: room.name,
        mealPlan: room.mealType,
        bedType: room.bedType,
      },
      pricing: {
        baseFare,
        taxes,
        discount,
        agentMargin,
        netFare,
        sellingPrice,
        grandTotal,
        paymentMode,
      },
      gst,
      supplierName,
      specialRequests,
      cancellationPolicy,
      policies: hotel.policies || FALLBACK_HOTEL.policies,
      terms: TERMS,
      company: COMPANY,
      qrUrl,
      qrPayload,
    }),
    [
      bookingId,
      voucherNo,
      invoiceNo,
      hotelConfirmationNo,
      bookingDate,
      paymentDate,
      bookingStatus,
      confirmationStatus,
      viewMode,
      customerName,
      leadGuestName,
      guestPhone,
      guestEmail,
      hotel,
      hotelAddress,
      hotelPhone,
      hotelEmail,
      emergencyContact,
      checkInDate,
      checkOutDate,
      checkInRaw,
      checkOutRaw,
      nights,
      roomsCount,
      adults,
      children,
      occupancyLabel,
      room,
      baseFare,
      taxes,
      discount,
      agentMargin,
      netFare,
      sellingPrice,
      grandTotal,
      paymentMode,
      gst,
      supplierName,
      specialRequests,
      cancellationPolicy,
      qrUrl,
      qrPayload,
    ],
  );

  useEffect(() => {
    if (!bookingId || isLoading) return;
    persistVoucherDoc(bookingId, documentMeta);
  }, [bookingId, documentMeta, isLoading]);

  return {
    isLoading,
    error,
    hotel,
    room,
    primaryGuest,
    additionalGuests,
    guestPhone,
    guestEmail,
    hotelImage,
    hotelAddress,
    hotelPhone,
    hotelEmail,
    emergencyContact,
    nights,
    roomsCount,
    adults,
    children,
    checkInDate,
    checkOutDate,
    occupancyLabel,
    bookingId,
    voucherNo,
    invoiceNo,
    hotelConfirmationNo,
    bookingDate,
    paymentDate,
    paymentMode,
    totalPaid: grandTotal,
    bookingStatus,
    confirmationStatus,
    supplierName,
    specialRequests,
    cancellationPolicy,
    customerName,
    leadGuestName,
    pricing: {
      baseFare,
      taxes,
      discount,
      agentMargin,
      netFare,
      sellingPrice,
      grandTotal,
    },
    gst,
    qrUrl,
    qrPayload,
    documentMeta,
    savedDoc,
    viewMode,
    company: COMPANY,
    terms: TERMS,
  };
}
