import { dateLabel } from "../../shared/bookingData";
import { AMENITY_ICON_MAP } from "./HotelGuestDetails";
import {
  validateGuestField,
  validateContactField,
  validateOptionalContact,
} from "../../../utils/validation/validation";

export { validateGuestField, validateContactField, validateOptionalContact };

export const amenityIcon = (label) => {
  const match = AMENITY_ICON_MAP.find(([pattern]) => pattern.test(label));
  return match ? match[1] : "bi-check2-circle";
};

export const sanitizeName = (value) => {
  const raw = String(value ?? "")
    .replace(/[^A-Za-z\s]/g, "")  
    .replace(/^\s+/, "")          
    .replace(/\s{2,}/g, " ");     

  
  const titled = raw.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());

  return titled.slice(0, 20);    
};

export const sanitizePhone = (value) => {
  const digits = String(value ?? "").replace(/\D/g, "");
  const validStart = digits.replace(/^[0-5]+/, "");
  return validStart.slice(0, 10);
};

export const sanitizeEmail = (value) =>
  String(value ?? "").replace(/\s/g, "");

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

export const hotelImageSrc = (hotel, fallback) =>
  hotel?.images?.[0] ||
  hotel?.hotelImage ||
  hotel?.image ||
  hotel?.imageUrl ||
  fallback;
