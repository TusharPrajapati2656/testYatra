/**
 * visaLinks.js
 * ---------------------------------------------------------------------
 * Popular visa destination links.
 *
 * Reuses REAL country ids from `pages/Visa/modules/VisaLanding.jsx` and
 * the existing "/visa/details/:countryId" route — no new route required.
 * Keep ids in sync with the `countries` array in VisaLanding.jsx.
 */

const buildVisaLink = (countryId, country) => ({
  id: countryId,
  countryId,
  label: `${country} Visa`,
  to: `/visa/details/${countryId}`,
});

export const visaLinks = [
  buildVisaLink("united-states", "United States"),
  buildVisaLink("united-kingdom", "United Kingdom"),
  buildVisaLink("canada", "Canada"),
  buildVisaLink("australia", "Australia"),
  buildVisaLink("schengen", "Schengen (Europe)"),
  buildVisaLink("japan", "Japan"),
  buildVisaLink("singapore", "Singapore"),
  buildVisaLink("thailand", "Thailand"),
  buildVisaLink("uae", "United Arab Emirates"),
];
