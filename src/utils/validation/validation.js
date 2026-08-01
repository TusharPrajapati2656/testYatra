/**
 * ============================================================================
 * validation.js
 * ============================================================================
 * Reusable Validation Engine — Clean Architecture / SOLID / production-ready
 *
 * Responsibility:
 *   - Atomic validator primitives (required, stringType, minLength, …)
 *   - Validator composer (compose)
 *   - Factory (createValidator)
 *   - Pre-built domain validators (validateTitle, validateEmail, …)
 *   - Field-key dispatch helpers (validateGuestField, …)
 *   - Pure boolean helpers (isValid*)
 *   - Public re-exports from regex.js / messages.js
 * ============================================================================
 */

import {
  REGEX_PATTERNS,
  VALIDATION_LIMITS,
  ALLOWED_TITLES,
  normalizeText,
  normalizeEmail,
  normalizePhone,
  looksUnsafe,
  looksLikeInjection,
  /* backward-compat aliases — consumed by external callers */
  containsUnsafeCharacters,
  containsInjectionPatterns,
} from "./regex";

import { ERROR_MESSAGES } from "./messages";

/* -------------------------------------------------------------------------- */
/*                              Result Helpers                                */
/* -------------------------------------------------------------------------- */

/**
 * @typedef {{ isValid: true,  error: ""     }} SuccessResult
 * @typedef {{ isValid: false, error: string }} FailureResult
 * @typedef {SuccessResult | FailureResult}    ValidationResult
 */

/** @returns {SuccessResult} */
const success = () => Object.freeze({ isValid: true, error: "" });

/**
 * @param {string} error
 * @returns {FailureResult}
 */
const failure = (error) => Object.freeze({ isValid: false, error });

/* -------------------------------------------------------------------------- */
/*                          Atomic Validator Primitives                       */
/* -------------------------------------------------------------------------- */

const required = (field) => (value) =>
  value === undefined ||
  value === null ||
  value === "" ||
  (typeof value === "string" && value.trim() === "")
    ? failure(ERROR_MESSAGES.REQUIRED(field))
    : success();

const stringType = (field) => (value) =>
  typeof value !== "string"
    ? failure(ERROR_MESSAGES.INVALID_TYPE(field))
    : success();

const minLength = (field, min) => (value) =>
  value.length < min
    ? failure(ERROR_MESSAGES.TOO_SHORT(field, min))
    : success();

const maxLength = (field, max) => (value) =>
  value.length > max ? failure(ERROR_MESSAGES.TOO_LONG(field, max)) : success();

const pattern = (field, regex, message) => (value) =>
  !regex.test(value)
    ? failure(message || ERROR_MESSAGES.INVALID(field))
    : success();

/**
 * Heuristic: reject residual unsafe/invisible characters after normalization.
 * NOT a security guarantee — defense-in-depth only.
 */
const noUnsafeChars = () => (value) =>
  looksUnsafe(value) ? failure(ERROR_MESSAGES.SECURITY) : success();

/**
 * Heuristic: reject common injection/XSS fragments.
 * NOT a security guarantee — defense-in-depth only.
 */
const noInjectionHeuristic = () => (value) =>
  looksLikeInjection(value) ? failure(ERROR_MESSAGES.SECURITY) : success();

const oneOf = (field, allowed, message) => (value) =>
  !allowed.includes(value)
    ? failure(message || ERROR_MESSAGES.NOT_IN_LIST(field))
    : success();

/* -------------------------------------------------------------------------- */
/*                        Validator Composer                                  */
/* -------------------------------------------------------------------------- */

/**
 * Short-circuit composition of validators.
 * Returns the first failure, or success if all pass.
 *
 * @param {...((value: unknown) => ValidationResult)} validators
 * @returns {(value: unknown) => ValidationResult}
 */
export const compose =
  (...validators) =>
  (value) => {
    for (const v of validators) {
      const result = v(value);
      if (!result.isValid) return result;
    }
    return success();
  };

/* -------------------------------------------------------------------------- */
/*                         Validator Factory                                  */
/* -------------------------------------------------------------------------- */

/**
 * @typedef {Object} ValidatorConfig
 * @property {string}   field
 * @property {boolean}  [required=true]
 * @property {(value: unknown) => string} [normalize]
 * @property {number}   [min]
 * @property {number}   [max]
 * @property {RegExp}   [regex]
 * @property {string}   [regexMessage]
 * @property {readonly string[]} [allowed]       - enum / whitelist
 * @property {string}   [allowedMessage]
 * @property {boolean}  [secure=true]            - run security heuristics
 * @property {Array<(value: string) => ValidationResult>} [custom]
 */

/**
 * Creates an immutable, reusable field validator.
 *
 * Execution order:
 *   1. Required / optional short-circuit
 *   2. Type guard (must be string)
 *   3. Normalize
 *   4. Security heuristics (when secure !== false)
 *   5. Length bounds
 *   6. Enum / whitelist
 *   7. Regex pattern
 *   8. Custom validators
 *
 * @param {ValidatorConfig} config
 * @returns {(value: unknown) => ValidationResult}
 */
export const createValidator = ({
  field,
  required: isRequired = true,
  normalize = (v) => String(v ?? ""),
  min,
  max,
  regex,
  regexMessage,
  allowed,
  allowedMessage,
  secure = true,
  custom = [],
}) => {
  /** Pre-build stateless atomic validators where possible */
  const unsafeCheck = noUnsafeChars();
  const injectCheck = noInjectionHeuristic();

  return (value) => {
    // 1. Required / optional short-circuit
    if (isRequired) {
      const req = required(field)(value);
      if (!req.isValid) return req;
    } else if (
      value === undefined ||
      value === null ||
      value === "" ||
      (typeof value === "string" && value.trim() === "")
    ) {
      return success();
    }

    // 2. Type guard — must be a string before any further processing
    const typeCheck = stringType(field)(value);
    if (!typeCheck.isValid) return typeCheck;

    // 3. Normalize
    const normalized = normalize(value);

    // 4. Security heuristics (defense-in-depth, not a security guarantee)
    if (secure) {
      const unsafeRes = unsafeCheck(normalized);
      if (!unsafeRes.isValid) return unsafeRes;

      const injectRes = injectCheck(normalized);
      if (!injectRes.isValid) return injectRes;
    }

    // 5. Length bounds
    if (min !== undefined) {
      const r = minLength(field, min)(normalized);
      if (!r.isValid) return r;
    }
    if (max !== undefined) {
      const r = maxLength(field, max)(normalized);
      if (!r.isValid) return r;
    }

    // 6. Enum / whitelist
    if (allowed) {
      const r = oneOf(field, allowed, allowedMessage)(normalized);
      if (!r.isValid) return r;
    }

    // 7. Regex pattern
    if (regex) {
      const r = pattern(field, regex, regexMessage)(normalized);
      if (!r.isValid) return r;
    }

    // 8. Custom validators
    for (const v of custom) {
      const r = v(normalized);
      if (!r.isValid) return r;
    }

    return success();
  };
};

/* -------------------------------------------------------------------------- */
/*                         PRE-BUILT DOMAIN VALIDATORS                        */
/* -------------------------------------------------------------------------- */

export const validateTitle = createValidator({
  field: "Title",
  required: true,
  normalize: normalizeText,
  allowed: ALLOWED_TITLES,
  allowedMessage: ERROR_MESSAGES.NOT_IN_LIST("Title"),
  secure: false, // enum check is sufficient; security check on free-text not needed
});

export const validateFirstName = createValidator({
  field: "First name",
  required: true,
  normalize: normalizeText,
  min: VALIDATION_LIMITS.NAME.MIN,
  max: VALIDATION_LIMITS.NAME.MAX,
  regex: REGEX_PATTERNS.NAME,
  regexMessage: ERROR_MESSAGES.NAME,
});

export const validateLastName = createValidator({
  field: "Last name",
  required: true,
  normalize: normalizeText,
  min: VALIDATION_LIMITS.NAME.MIN,
  max: VALIDATION_LIMITS.NAME.MAX,
  regex: REGEX_PATTERNS.NAME,
  regexMessage: ERROR_MESSAGES.NAME,
});

export const validateEmail = createValidator({
  field: "Email address",
  required: true,
  normalize: normalizeEmail,
  max: VALIDATION_LIMITS.EMAIL.MAX,
  regex: REGEX_PATTERNS.EMAIL,
  regexMessage: ERROR_MESSAGES.EMAIL,
});

export const validateOptionalEmail = createValidator({
  field: "Email address",
  required: false,
  normalize: normalizeEmail,
  max: VALIDATION_LIMITS.EMAIL.MAX,
  regex: REGEX_PATTERNS.EMAIL,
  regexMessage: ERROR_MESSAGES.EMAIL,
});

/**
 * Business-specific exact-digit mobile (preserves 10-digit contract).
 */
export const validatePhone = createValidator({
  field: "Mobile number",
  required: true,
  normalize: normalizePhone,
  min: VALIDATION_LIMITS.MOBILE_EXACT,
  max: VALIDATION_LIMITS.MOBILE_EXACT,
  regex: REGEX_PATTERNS.PHONE_EXACT,
  regexMessage: ERROR_MESSAGES.PHONE_EXACT(VALIDATION_LIMITS.MOBILE_EXACT),
  secure: false, // numeric-only field; injection heuristics not applicable
});

export const validateOptionalPhone = createValidator({
  field: "Mobile number",
  required: false,
  normalize: normalizePhone,
  min: VALIDATION_LIMITS.MOBILE_EXACT,
  max: VALIDATION_LIMITS.MOBILE_EXACT,
  regex: REGEX_PATTERNS.PHONE_EXACT,
  regexMessage: ERROR_MESSAGES.PHONE_EXACT(VALIDATION_LIMITS.MOBILE_EXACT),
  secure: false,
});

/**
 * International E.164 phone validator.
 * Additive — does not replace existing validatePhone contract.
 */
export const validateE164Phone = createValidator({
  field: "Phone number",
  required: true,
  normalize: normalizePhone,
  min: VALIDATION_LIMITS.PHONE.MIN,
  max: VALIDATION_LIMITS.PHONE.MAX + 1, // allow leading +
  regex: REGEX_PATTERNS.PHONE_E164,
  regexMessage: ERROR_MESSAGES.PHONE,
  secure: false,
});

export const validateOptionalE164Phone = createValidator({
  field: "Phone number",
  required: false,
  normalize: normalizePhone,
  min: VALIDATION_LIMITS.PHONE.MIN,
  max: VALIDATION_LIMITS.PHONE.MAX + 1,
  regex: REGEX_PATTERNS.PHONE_E164,
  regexMessage: ERROR_MESSAGES.PHONE,
  secure: false,
});

/* -------------------------------------------------------------------------- */
/*                         Field-key Dispatch Maps                            */
/* -------------------------------------------------------------------------- */

/**
 * Map-based dispatch avoids switch statements and is O(1).
 * Adding a new field = add one entry, not a new case.
 */
const GUEST_VALIDATORS = Object.freeze({
  title: validateTitle,
  first: validateFirstName,
  last: validateLastName,
});

const CONTACT_VALIDATORS = Object.freeze({
  phone: validatePhone,
  email: validateEmail,
});

const OPTIONAL_CONTACT_VALIDATORS = Object.freeze({
  phone: validateOptionalPhone,
  email: validateOptionalEmail,
});

/**
 * Returns an error string for a required guest field, or "" if valid.
 * @param {"title"|"first"|"last"} key
 * @param {unknown} value
 * @returns {string}
 */
export const validateGuestField = (key, value) =>
  GUEST_VALIDATORS[key]?.(value).error ?? "";

/**
 * Returns an error string for a required contact field, or "" if valid.
 * @param {"phone"|"email"} key
 * @param {unknown} value
 * @returns {string}
 */
export const validateContactField = (key, value) =>
  CONTACT_VALIDATORS[key]?.(value).error ?? "";

/**
 * Returns an error string for an optional contact field, or "" if valid/empty.
 * @param {"phone"|"email"} key
 * @param {unknown} value
 * @returns {string}
 */
export const validateOptionalContact = (key, value) =>
  OPTIONAL_CONTACT_VALIDATORS[key]?.(value).error ?? "";

/* -------------------------------------------------------------------------- */
/*                         Pure Boolean Validators                            */
/* -------------------------------------------------------------------------- */

/**
 * @param {unknown} value
 * @returns {boolean}
 */
export const isValidName = (value) => {
  if (typeof value !== "string") return false;
  const name = normalizeText(value);
  if (
    name.length < VALIDATION_LIMITS.NAME.MIN ||
    name.length > VALIDATION_LIMITS.NAME.MAX
  ) {
    return false;
  }
  if (looksUnsafe(name) || looksLikeInjection(name)) return false;
  return REGEX_PATTERNS.NAME.test(name);
};

/**
 * @param {unknown} value
 * @returns {boolean}
 */
export const isValidEmail = (value) => {
  if (typeof value !== "string") return false;
  const email = normalizeEmail(value);
  if (email.length > VALIDATION_LIMITS.EMAIL.MAX) return false;
  if (looksUnsafe(email) || looksLikeInjection(email)) return false;
  return REGEX_PATTERNS.EMAIL.test(email);
};

/**
 * E.164 boolean check.
 * @param {unknown} value
 * @returns {boolean}
 */
export const isValidPhone = (value) => {
  if (typeof value !== "string") return false;
  const phone = normalizePhone(value);
  if (looksUnsafe(phone)) return false;
  return REGEX_PATTERNS.PHONE_E164.test(phone);
};

/**
 * Exact-digit mobile boolean check (business rule).
 * @param {unknown} value
 * @returns {boolean}
 */
export const isValidExactPhone = (value) => {
  if (typeof value !== "string") return false;
  const phone = normalizePhone(value);
  if (looksUnsafe(phone)) return false;
  return REGEX_PATTERNS.PHONE_EXACT.test(phone);
};

/**
 * @param {unknown} value
 * @returns {boolean}
 */
export const isValidTitle = (value) => {
  if (typeof value !== "string") return false;
  return ALLOWED_TITLES.includes(normalizeText(value));
};

/* -------------------------------------------------------------------------- */
/*                              Public Re-exports                             */
/* -------------------------------------------------------------------------- */

export {
  REGEX_PATTERNS,
  VALIDATION_LIMITS,
  ALLOWED_TITLES,
  ERROR_MESSAGES,
  normalizeText,
  normalizeEmail,
  normalizePhone,
  /** @deprecated Use {@link looksUnsafe} */
  containsUnsafeCharacters,
  /** @deprecated Use {@link looksLikeInjection} */
  containsInjectionPatterns,
  looksUnsafe,
  looksLikeInjection,
};
