import { useState, useCallback } from "react";
import { DEMO_COUPONS } from "../hotelGuestDetails";
import { FALLBACK_COUPONS } from "../constants";

export function useCoupon({ roomTotal, setPromo }) {
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const applyCouponObj = useCallback(
    (couponObj) => {
      setAppliedCoupon({
        code: couponObj.code,
        discount: couponObj.discount,
        label: couponObj.amountText || couponObj.label,
      });
      setPromo?.(true);
      setCouponError("");
      setCouponInput(couponObj.code);
    },
    [setPromo],
  );

  const applyManual = useCallback(() => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError("Enter a coupon code");
      return;
    }

    const fromList = DEMO_COUPONS.find((c) => c.code === code);
    if (fromList) {
      applyCouponObj(fromList);
      return;
    }

    if (code === "STAY10") {
      applyCouponObj({
        code: "STAY10",
        discount: Math.round(roomTotal * 0.1),
        label: "10% off room rate",
      });
      return;
    }

    const fallback = FALLBACK_COUPONS[code];
    if (fallback) {
      applyCouponObj(fallback);
      return;
    }

    setCouponError("Invalid or expired coupon");
    setAppliedCoupon(null);
  }, [couponInput, roomTotal, applyCouponObj]);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setPromo?.(false);
    setCouponInput("");
    setCouponError("");
  }, [setPromo]);

  const onInputChange = useCallback((value) => {
    setCouponInput(String(value).toUpperCase());
    setCouponError("");
  }, []);

  return {
    couponInput,
    couponError,
    appliedCoupon,
    applyCouponObj,
    applyManual,
    removeCoupon,
    onInputChange,
  };
}