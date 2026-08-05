import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { toSlug } from "../../../utils/internalLinks";
import "./InternalLinkSection.css";

/**
 * InternalLinkSection.jsx
 * -----------------------------------------------------------------------
 * Generic, reusable SEO/internal-linking section: heading + optional
 * description + a grid of links, with an optional "View all" CTA.
 *
 * Purely presentational — receives fully-resolved data via props (see
 * hooks/useInternalLinks.js for how a page obtains that data). Pass
 * `children` to swap the default link grid for a specialised layout
 * (e.g. <PopularRoutes />) while keeping the same heading/CTA chrome.
 */
function InternalLinkSection({
  title,
  description = "",
  links = [],
  viewAllLink = null,
  headingLevel: HeadingTag = "h2",
  children = null,
  className = "",
}) {
  const hasContent = children || links.length > 0;
  if (!title || !hasContent) return null;

  const headingId = `ils-heading-${toSlug(title)}`;

  return (
    <section className={`ils-section ils-section--horizontal${className ? ` ${className}` : ""}`} aria-labelledby={headingId}>
      <header className="ils-section__header">
        <div className="ils-section__title-wrapper">
          <span className="ils-section__icon-badge">
            <i className="bi bi-compass-fill" />
          </span>
          <div>
            <HeadingTag id={headingId} className="ils-section__title">
              {title}
            </HeadingTag>
            {description && <p className="ils-section__description">{description}</p>}
          </div>
        </div>
      </header>

      {children ?? (
        <ul className="ils-section__grid">
          {links.map((link) => (
            <li key={link.id ?? link.to} className="ils-section__item">
              <Link to={link.to} className="ils-section__link">
                <i className="bi bi-arrow-right-circle-fill ils-section__link-icon" />
                <span>{link.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {viewAllLink?.to && (
        <Link to={viewAllLink.to} className="ils-section__view-all">
          <span>{viewAllLink.label ?? "View all"}</span>
          <i className="bi bi-arrow-right ils-section__view-all-arrow" />
        </Link>
      )}
    </section>
  );
}

InternalLinkSection.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  links: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      label: PropTypes.string.isRequired,
      to: PropTypes.string.isRequired,
    }),
  ),
  viewAllLink: PropTypes.shape({
    to: PropTypes.string.isRequired,
    label: PropTypes.string,
  }),
  headingLevel: PropTypes.oneOf(["h1", "h2", "h3"]),
  children: PropTypes.node,
  className: PropTypes.string,
};

export default InternalLinkSection;
