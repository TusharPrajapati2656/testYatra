import { useState, useCallback } from "react";
import { EMPTY_GUEST } from "../constants";
import {
  sanitizeName,
  sanitizePhone,
  validateGuestField,
  validateOptionalContact,
} from "../helpers";

export function useAdditionalGuests() {
  const [additionalGuests, setAdditionalGuests] = useState([]);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [modalGuest, setModalGuest] = useState({ ...EMPTY_GUEST });
  const [modalTouched, setModalTouched] = useState({});

  const openGuestModal = useCallback(() => {
    setModalGuest({ ...EMPTY_GUEST });
    setModalTouched({});
    setShowGuestModal(true);
  }, []);

  const closeGuestModal = useCallback(() => {
    setShowGuestModal(false);
    setModalGuest({ ...EMPTY_GUEST });
    setModalTouched({});
  }, []);

  const handleModalBlur = useCallback((key) => {
    setModalTouched((prev) => ({ ...prev, [key]: true }));
  }, []);

  const onModalChange = useCallback((key, raw) => {
    let value = raw;
    if (key === "first" || key === "last") value = sanitizeName(raw);
    if (key === "phone") value = sanitizePhone(raw);
    setModalGuest((p) => ({ ...p, [key]: value }));
  }, []);

  const modalFieldError = useCallback(
    (key) => {
      if (!modalTouched[key]) return "";
      if (key === "email" || key === "phone")
        return validateOptionalContact(key, modalGuest[key]);
      return validateGuestField(key, modalGuest[key]);
    },
    [modalTouched, modalGuest],
  );

  const isModalFieldValid = useCallback(
    (key) => {
      if (key === "email" || key === "phone") {
        return Boolean(modalGuest[key]) && !validateOptionalContact(key, modalGuest[key]);
      }
      return !validateGuestField(key, modalGuest[key]);
    },
    [modalGuest],
  );

  const saveAdditionalGuest = useCallback(() => {
    const keys = ["title", "first", "last", "email", "phone"];
    const nextTouched = Object.fromEntries(keys.map((k) => [k, true]));
    setModalTouched(nextTouched);

    const hasError = keys.some((key) => {
      if (key === "email" || key === "phone")
        return Boolean(validateOptionalContact(key, modalGuest[key]));
      return Boolean(validateGuestField(key, modalGuest[key]));
    });
    if (hasError) {
      const firstInvalidKey = keys.find((key) => {
        if (key === "email" || key === "phone") {
          return Boolean(validateOptionalContact(key, modalGuest[key]));
        }
        return Boolean(validateGuestField(key, modalGuest[key]));
      });

      requestAnimationFrame(() => {
        const field = document.getElementById(`modal-${firstInvalidKey}`);
        field?.scrollIntoView({ behavior: "smooth", block: "center" });
        field?.focus({ preventScroll: true });
      });
      return;
    }

    setAdditionalGuests((prev) => [
      ...prev,
      {
        ...modalGuest,
        first: modalGuest.first.trim(),
        last: modalGuest.last.trim(),
        email: modalGuest.email.trim(),
        id: `g-${Date.now()}`,
      },
    ]);
    closeGuestModal();
  }, [modalGuest, closeGuestModal]);

  const removeAdditionalGuest = useCallback((id) => {
    setAdditionalGuests((prev) => prev.filter((g) => g.id !== id));
  }, []);

  return {
    additionalGuests,
    showGuestModal,
    modalGuest,
    openGuestModal,
    closeGuestModal,
    handleModalBlur,
    onModalChange,
    modalFieldError,
    isModalFieldValid,
    saveAdditionalGuest,
    removeAdditionalGuest,
  };
}
