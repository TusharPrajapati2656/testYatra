/**
 * Thin wrapper around the shared `.common-section-label` class, used by
 * FareType, PopularSuggestions, and the budget/price row label. Exists
 * mainly so the label markup has one canonical source instead of every
 * caller writing `<span className="common-section-label">`.
 */
export default function SectionLabel({ children, className = "common-section-label" }) {
  return <span className={className}>{children}</span>;
}
