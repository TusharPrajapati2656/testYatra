import { useState, useCallback, useMemo } from "react";
import { EMAIL_REGEX } from "../constants";
import {
  sanitizeName,
  sanitizePhone,
  validateGuestField,
  validateContactField,
} from "../helpers";

export function useGuestForm({ guest, setGuest, contact, setContact }) {
  const [touched, setTouched] = useState({});
  const [bookingFor, setBookingFor] = useState("self");
  const [paymentMethod, setPaymentMethod] = useState("upi");

  const handleBlur = useCallback((key) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
  }, []);

  const markAllTouched = useCallback(() => {
    setTouched({
      "guest-title": true,
      "guest-first": true,
      "guest-last": true,
      "contact-phone": true,
      "contact-email": true,
    });
  }, []);

  const updateGuest = useCallback(
    (patch) => setGuest({ ...guest, ...patch }),
    [guest, setGuest],
  );

  const updateContact = useCallback(
    (patch) => setContact({ ...contact, ...patch }),
    [contact, setContact],
  );

  const onGuestChange = useCallback(
    (key, raw) => {
      const value =
        key === "first" || key === "last" ? sanitizeName(raw) : raw;
      updateGuest({ [key]: value });
    },
    [updateGuest],
  );

  const onContactChange = useCallback(
    (key, raw) => {
      const value = key === "phone" ? sanitizePhone(raw) : raw;
      updateContact({ [key]: value });
    },
    [updateContact],
  );

  const guestError = useCallback(
    (key) => {
      if (!touched[`guest-${key}`]) return "";
      return validateGuestField(key, guest?.[key]);
    },
    [touched, guest],
  );

  const contactError = useCallback(
    (key) => {
      if (!touched[`contact-${key}`]) return "";
      return validateContactField(key, contact?.[key]);
    },
    [touched, contact],
  );

  const isGuestOk = useCallback(
    (key) => Boolean(guest?.[key] && String(guest[key]).trim()),
    [guest],
  );

  const isContactOk = useCallback(
    (key) => {
      if (key === "email") return EMAIL_REGEX.test(contact?.email || "");
      if (key === "phone") return (contact?.phone || "").length >= 10;
      return false;
    },
    [contact],
  );

  const firstInvalidField = useMemo(() => {
    if (validateGuestField("title", guest?.title)) return "guest-title";
    if (validateGuestField("first", guest?.first)) return "guest-first";
    if (validateGuestField("last", guest?.last)) return "guest-last";
    if (validateContactField("phone", contact?.phone)) return "contact-phone";
    if (validateContactField("email", contact?.email)) return "contact-email";
    return null;
  }, [guest, contact]);

  const formValid = useMemo(
    () => !firstInvalidField && Boolean(paymentMethod),
    [firstInvalidField, paymentMethod],
  );

  return {
    bookingFor,
    setBookingFor,
    paymentMethod,
    setPaymentMethod,
    handleBlur,
    markAllTouched,
    onGuestChange,
    onContactChange,
    guestError,
    contactError,
    isGuestOk,
    isContactOk,
    firstInvalidField,
    formValid,
  };
}
