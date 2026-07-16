import "./BookingLayout.css";

/**
 * BookingLayout
 * --------------------------------------------------------------------------
 * Reusable two-column page shell for booking/checkout style flows.
 *
 * - `children`  -> Main content column (left, ~70% desktop / ~65% tablet).
 * - `sidebar`   -> Sticky secondary column (right, ~30% desktop / ~35% tablet).
 *                  Collapses below the main content on mobile.
 *
 * This component is purely a layout/positioning wrapper. It does not own
 * or restyle any of the content passed into it — sections keep their
 * existing classes and styles and are simply arranged into the grid.
 *
 * Usage:
 *   <BookingLayout sidebar={<FareSummarySidebar />}>
 *     <TripTypeSection />
 *     <ContactDetailsSection />
 *     ...
 *   </BookingLayout>
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Main column content (required).
 * @param {React.ReactNode} [props.sidebar] - Sticky sidebar content. Layout
 *   falls back to a single column if omitted.
 * @param {string} [props.className] - Extra class name(s) for page-specific overrides.
 */
export default function BookingLayout({ children, sidebar, className = "" }) {
  return (
    <div className={`booking-layout ${className}`.trim()}>
      {/* Main content column */}
      <div className="booking-layout__main">{children}</div>

      {/* Sticky sidebar column */}
      {sidebar && <div className="booking-layout__sidebar">{sidebar}</div>}
    </div>
  );
}
