import { useMemo } from "react";
import { TAX_RATE, INSURANCE_PER_NIGHT } from "../constants";

export function useHotelPricing({
  hotel,
  room,
  nights,
  roomsCount,
  insuranceSelected,
  appliedCoupon,
}) {
  return useMemo(() => {
    const baseRoomPrice = Number(room?.price || hotel?.price || 0);
    const roomTotal = baseRoomPrice * nights * roomsCount;
    const taxes = Math.round(roomTotal * TAX_RATE);
    const insuranceFee = insuranceSelected
      ? Math.round(INSURANCE_PER_NIGHT * nights)
      : 0;
    const couponDiscount = Number(appliedCoupon?.discount || 0);
    const grandTotal = Math.max(
      0,
      roomTotal + taxes + insuranceFee - couponDiscount,
    );

    return {
      baseRoomPrice,
      roomTotal,
      taxes,
      insuranceFee,
      couponDiscount,
      grandTotal,
    };
  }, [hotel, room, nights, roomsCount, insuranceSelected, appliedCoupon]);
}