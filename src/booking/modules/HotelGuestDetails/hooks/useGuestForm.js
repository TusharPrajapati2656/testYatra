import { useState, useCallback, useMemo, useEffect } from "react";
import {
  sanitizeName,
  sanitizePhone,
  sanitizeEmail,
  validateGuestField,
  validateContactField,
} from "../helpers";

export function useGuestForm({ guest, setGuest, contact, setContact }) {
  const [touched, setTouched] = useState({});
  const [bookingFor, setBookingForState] = useState("self");
  const [paymentMethod, setPaymentMethod] = useState("upi");

  // Prefill details for "Myself" (self)
  const prefillSelfDetails = useCallback(() => {
    setGuest((prev) => ({
      ...prev,
      title: prev?.title || "Mr",
      first: prev?.first || "Tushar",
      last: prev?.last || "Kumar",
    }));
    setContact((prev) => ({
      ...prev,
      phone: prev?.phone || "9899531617",
      email: prev?.email || "tk997146@gmail.com",
    }));
  }, [setGuest, setContact]);

  // Initial mount prefill if bookingFor is "self"
  useEffect(() => {
    if (bookingFor === "self" && (!guest?.first || guest.first === "")) {
      prefillSelfDetails();
    }
  }, []);

  const setBookingFor = useCallback(
    (value) => {
      setBookingForState(value);
      if (value === "self") {
        setGuest((prev) => ({
          ...prev,
          title: "Mr",
          first: "Tushar",
          last: "Kumar",
        }));
        setContact((prev) => ({
          ...prev,
          phone: "9899531617",
          email: "tk997146@gmail.com",
        }));
      } else {
        setGuest((prev) => ({
          ...prev,
          title: "",
          first: "",
          last: "",
        }));
      }
    },
    [setGuest, setContact],
  );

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
      const value =
        key === "phone" ? sanitizePhone(raw)
        : key === "email" ? sanitizeEmail(raw)
        : raw;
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
    (key) => !validateGuestField(key, guest?.[key]),
    [guest]
  );

  const isContactOk = useCallback(
    (key) => !validateContactField(key, contact?.[key]),
    [contact]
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
