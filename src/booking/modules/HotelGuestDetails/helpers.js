import { dateLabel } from "../../shared/bookingData";
import { AMENITY_ICON_MAP } from "./hotelGuestDetails";
import { EMAIL_REGEX, NAME_REGEX } from "./constants";

export const amenityIcon = (label) => {
  const match = AMENITY_ICON_MAP.find(([pattern]) => pattern.test(label));
  return match ? match[1] : "bi-check2-circle";
};

export const sanitizeName = (value) =>
  String(value ?? "").replace(/[^a-zA-Z\s'-]/g, "");

export const sanitizePhone = (value) =>
  String(value ?? "").replace(/\D/g, "").slice(0, 10);

export const formatDate = (iso) => {
  if (!iso) return "—";
  try {
    return (
      dateLabel?.(iso) ||
      new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    );
  } catch {
    return iso;
  }
};

export const validateGuestField = (key, value) => {
  const v = String(value ?? "").trim();
  switch (key) {
    case "title":
      return v ? "" : "Title is required";
    case "first":
      if (!v) return "First name is required";
      if (!NAME_REGEX.test(v))
        return "Must be at least 2 letters (no special characters)";
      return "";
    case "last":
      if (!v) return "Last name is required";
      if (!NAME_REGEX.test(v))
        return "Must be at least 2 letters (no special characters)";
      return "";
    default:
      return "";
  }
};

export const validateContactField = (key, value) => {
  const v = String(value ?? "").trim();
  if (key === "email") {
    if (!v) return "Email is required";
    if (!EMAIL_REGEX.test(v)) return "Enter a valid email address";
    return "";
  }
  if (key === "phone") {
    if (!v) return "Mobile number is required";
    if (v.length !== 10) return "Mobile number must be exactly 10 digits";
    return "";
  }
  return "";
};

/** Optional modal fields — empty is OK; if filled, must be valid */
export const validateOptionalContact = (key, value) => {
  const v = String(value ?? "").trim();
  if (!v) return "";
  if (key === "email" && !EMAIL_REGEX.test(v))
    return "Enter a valid email address";
  if (key === "phone" && v.length !== 10)
    return "Mobile number must be exactly 10 digits";
  return "";
};

export const hotelImageSrc = (hotel, fallback) =>
  hotel?.images?.[0] || hotel?.hotelImage || hotel?.image || hotel?.imageUrl || fallback;