import "./SectionHeader.css";

/**
 * Generic section heading: small overline label, title, and an optional
 * right-aligned text-link style action button.
 *
 * @param {object} props
 * @param {string} props.overline - Small uppercase label above the title.
 * @param {string} props.title - Section title.
 * @param {string} [props.actionLabel] - Label for the trailing action button; omit to hide it.
 * @param {() => void} [props.onAction] - Click handler for the action button.
 */
export default function SectionHeader({ overline, title, actionLabel, onAction }) {
  return (
    <div className="vl-section-heading">
      <div>
        <span className="vl-overline">{overline}</span>
        <h2>{title}</h2>
      </div>
      {actionLabel && (
        <button type="button" onClick={onAction}>
          {actionLabel} <i className="bi bi-arrow-right" />
        </button>
      )}
    </div>
  );
}
