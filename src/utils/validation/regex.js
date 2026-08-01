/**
 * ============================================================================
 * regex.js
 * ============================================================================
 * Validation limits, patterns, normalization utilities & security heuristics.
 *
 * Responsibility: constants, regex, normalizers, and sanity-check helpers.
 * All boolean validators (isValid*) live in validation.js.
 * ============================================================================
 */

/* -------------------------------------------------------------------------- */
/*                              VALIDATION LIMITS                             */
/* -------------------------------------------------------------------------- */

export const VALIDATION_LIMITS = Object.freeze({
  NAME: Object.freeze({ MIN: 2, MAX: 20 }),
  EMAIL: Object.freeze({ MAX: 254 }),
  /** E.164 digit count (excluding optional leading +) */
  PHONE: Object.freeze({ MIN: 7, MAX: 15 }),
  /** Business-specific exact digit length (e.g. local mobile) */
  MOBILE_EXACT: 10,
});

/* -------------------------------------------------------------------------- */
/*                              ALLOWED ENUMS                                 */
/* -------------------------------------------------------------------------- */

export const ALLOWED_TITLES = Object.freeze([
  "Mr",
  "Mrs",
  "Ms",
  "Miss",
  "Dr",
  "Prof",
  "Mx",
]);

/* -------------------------------------------------------------------------- */
/*                              REGEX PATTERNS                                */
/* -------------------------------------------------------------------------- */

export const REGEX_PATTERNS = Object.freeze({
  /**
   * English-only name.
   * Only A-Z / a-z letters; a single space may separate words.
   */
  NAME: /^[A-Za-z]+( [A-Za-z]+)*$/,

  /**
   * Simplified RFC 5322 local-part @ domain.
   * Rejects consecutive dots, leading/trailing dots in labels.
   */
  EMAIL:
    /^(?=.{1,254}$)(?=.{1,64}@)[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/,

  /**
   * E.164 — optional +, then 7–15 digits, first digit non-zero.
   */
  PHONE_E164: /^\+?[1-9]\d{6,14}$/,

  /**
   * Exact-digit mobile (business rule, Indian 10-digit).
   * First digit must be 6, 7, 8, or 9 — the only valid Indian mobile prefixes.
   */
  PHONE_EXACT: new RegExp(`^[6-9]\\d{${VALIDATION_LIMITS.MOBILE_EXACT - 1}}$`),

  /**
   * Control / zero-width / bidirectional override characters.
   * Used for heuristic rejection after normalization.
   */
  UNSAFE_CHARS:
    /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/,

  /**
   * Common injection / XSS fragment patterns (defense-in-depth heuristic).
   * Rejects rather than silently sanitizes.
   */
  INJECTION_HEURISTIC:
    /(<\s*script|javascript\s*:|data\s*:\s*text\/html|on\w+\s*=|expression\s*\(|vbscript\s*:)/i,
});

/* -------------------------------------------------------------------------- */
/*                             NORMALIZATION                                  */
/* -------------------------------------------------------------------------- */

/**
 * Safe trim — returns empty string for non-strings.
 * @param {unknown} value
 * @returns {string}
 */
export const trim = (value) => (typeof value === "string" ? value.trim() : "");

/**
 * Collapse runs of whitespace to a single space.
 * @param {unknown} value
 * @returns {string}
 */
export const collapseWhitespace = (value) => trim(value).replace(/\s+/g, " ");

/**
 * NFC Unicode normalization after whitespace collapse.
 * @param {unknown} value
 * @returns {string}
 */
export const normalizeUnicode = (value) =>
  collapseWhitespace(value).normalize("NFC");

/**
 * Strip zero-width & BOM characters.
 * @param {unknown} value
 * @returns {string}
 */
export const removeZeroWidthCharacters = (value) =>
  normalizeUnicode(value).replace(/[\u200B-\u200D\uFEFF]/g, "");

/**
 * Strip ASCII control characters.
 * @param {unknown} value
 * @returns {string}
 */
export const removeControlCharacters = (value) =>
  removeZeroWidthCharacters(value).replace(/[\x00-\x1F\x7F]/g, "");

/**
 * Generic text normalization pipeline.
 * Converts any input to a clean, normalized string.
 * @param {unknown} value
 * @returns {string}
 */
export const normalizeText = (value) =>
  removeControlCharacters(String(value ?? ""));

/**
 * Email normalization — text pipeline + strip all spaces + lowercase.
 * Spaces are never valid in an email address.
 * @param {unknown} email
 * @returns {string}
 */
export const normalizeEmail = (email) =>
  normalizeText(email).replace(/\s/g, "").toLowerCase();

/**
 * Name normalization:
 *   - Strips all non-alpha, non-space characters.
 *   - Trims leading/trailing spaces.
 *   - Collapses multiple consecutive spaces into one.
 *   - Title-cases each word (e.g. "john doe" → "John Doe").
 * @param {unknown} value
 * @returns {string}
 */
export const normalizeName = (value) => {
  const cleaned = normalizeText(value)
    .replace(/[^A-Za-z\s]/g, "")   // English letters and spaces only
    .replace(/\s{2,}/g, " ")       // collapse consecutive spaces
    .trim();                        // remove leading/trailing spaces
  // Capitalize first letter of each word
  return cleaned.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());
};

/**
 * Phone normalization — digits only (no formatting), strips leading zeros.
 * Produces a clean digit string for exact-length validation.
 * @param {unknown} phone
 * @returns {string}
 */
export const normalizePhone = (phone) => {
  const digits = normalizeText(phone).replace(/\D/g, "");
  // Remove leading zeros so the value starts with a non-zero digit.
  return digits.replace(/^0+/, "");
};

/* -------------------------------------------------------------------------- */
/*                   SECURITY HEURISTIC HELPERS                               */
/*                                                                            */
/* These are heuristic checks, NOT a substitute for server-side security.    */
/* -------------------------------------------------------------------------- */

/**
 * Heuristic: returns true when input contains unsafe/invisible characters
 * that survive normalization and should cause rejection.
 * @param {string} value — already-normalized string
 * @returns {boolean}
 */
export const looksUnsafe = (value) => REGEX_PATTERNS.UNSAFE_CHARS.test(value);

/**
 * Heuristic: returns true when input matches common injection/XSS patterns.
 * Applied after normalization; triggers rejection rather than sanitization.
 * @param {string} value — already-normalized string
 * @returns {boolean}
 */
export const looksLikeInjection = (value) =>
  REGEX_PATTERNS.INJECTION_HEURISTIC.test(value);

/* -------------------------------------------------------------------------- */
/*                  LEGACY ALIASES (backward-compatible)                      */
/* -------------------------------------------------------------------------- */

/** @deprecated Use {@link looksUnsafe} */
export const containsUnsafeCharacters = looksUnsafe;

/** @deprecated Use {@link looksLikeInjection} */
export const containsInjectionPatterns = looksLikeInjection;
