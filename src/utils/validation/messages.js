/**
 * ============================================================================
 * messages.js
 * ============================================================================
 * Centralized Validation Error Messages — single source of truth
 * ============================================================================
 */

export const ERROR_MESSAGES = Object.freeze({
  /* -------------------------------------------------------------------------- */
  /*                                  Generic                                   */
  /* -------------------------------------------------------------------------- */

  REQUIRED: (field) => `${field} is required.`,

  INVALID: (field) => `Please enter a valid ${field.toLowerCase()}.`,

  INVALID_TYPE: (field) => `${field} has an invalid data type.`,

  TOO_SHORT: (field, min) => `${field} must be at least ${min} characters.`,

  TOO_LONG: (field, max) => `${field} must not exceed ${max} characters.`,

  EMPTY_WHITESPACE: (field) => `${field} cannot contain only whitespace.`,

  INVALID_CHARACTERS: (field) => `${field} contains invalid characters.`,

  NOT_IN_LIST: (field) => `${field} must be one of the allowed values.`,

  /* -------------------------------------------------------------------------- */
  /*                               Name Messages                                */
  /* -------------------------------------------------------------------------- */

  NAME: "Name can only contain English letters (A–Z) and spaces.",

  /* -------------------------------------------------------------------------- */
  /*                               Email Messages                               */
  /* -------------------------------------------------------------------------- */

  EMAIL: "Please enter a valid email address.",

  EMAIL_TOO_LONG: "Email address exceeds the maximum allowed length.",

  /* -------------------------------------------------------------------------- */
  /*                               Phone Messages                               */
  /* -------------------------------------------------------------------------- */

  PHONE: "Please enter a valid phone number.",

  PHONE_LENGTH: "Phone number must contain between 7 and 15 digits.",

  PHONE_EXACT: (digits) =>
    `Mobile number must be exactly ${digits} digits and start with 6, 7, 8, or 9.`,

  /* -------------------------------------------------------------------------- */
  /*                              Security Messages                             */
  /* -------------------------------------------------------------------------- */

  SECURITY: "Input contains unsupported or potentially unsafe characters.",

  /* -------------------------------------------------------------------------- */
  /*                              Custom Messages                               */
  /* -------------------------------------------------------------------------- */

  RESERVED_USERNAME: "This username is reserved and cannot be used.",

  DUPLICATE: (field) => `${field} already exists.`,

  NETWORK: "Unable to validate. Please try again.",

  SERVER: "Something went wrong. Please try again later.",
});