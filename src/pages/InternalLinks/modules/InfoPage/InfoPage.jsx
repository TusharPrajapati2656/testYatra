import PropTypes from "prop-types";
import { useParams } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import InternalLinkSection from "../../../../components/common/InternalLinks/InternalLinkSection";
import { useInternalLinks } from "../../../../hooks/useInternalLinks";
import { infoPageContent, infoPageFallback } from "../../shared/infoContent";
import "./InfoPage.css";

/**
 * InfoPage.jsx
 * -----------------------------------------------------------------------
 * Generic static-content landing page used by every "About", "Support"
 * and "Corporate" internal link (see routes/internalLinksRoutes.jsx).
 * One component serves ~16 SEO landing pages instead of duplicating a
 * near-identical page per link, while still giving every link its own
 * unique, crawlable, content-bearing URL.
 *
 * @param {"about"|"support"|"corporate"} category - selects the content bucket
 * @param {string} [slug] - explicit slug for single-segment routes (About);
 *   falls back to the ":slug" route param used by Support/Corporate routes
 * @param {string} relatedSection - INTERNAL_LINK_SECTIONS key rendered as
 *   a "keep exploring" section at the bottom of the page
 */
export default function InfoPage({ category, slug: fixedSlug, relatedSection }) {
  const params = useParams();
  const slug = fixedSlug ?? params.slug;
  const content = infoPageContent[category]?.[slug] ?? infoPageFallback;
  const related = useInternalLinks(relatedSection, { limit: 6 });

  return (
    <div className="info-page">
      <Header />
      <main className="info-page__main">
        <article className="info-page__content">
          <h1 className="info-page__title">{content.title}</h1>
          {content.body.map((paragraph, index) => (
            <p key={`${slug}-${index}`} className="info-page__paragraph">
              {paragraph}
            </p>
          ))}
        </article>

        {!related.isEmpty && (
          <InternalLinkSection
            title={related.title}
            description={related.description}
            links={related.links}
            className="info-page__related"
          />
        )}
      </main>
    </div>
  );
}

InfoPage.propTypes = {
  category: PropTypes.oneOf(["about", "support", "corporate"]).isRequired,
  slug: PropTypes.string,
  relatedSection: PropTypes.string.isRequired,
};
