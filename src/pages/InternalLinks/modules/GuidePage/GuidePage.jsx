import { useParams } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import InternalLinkSection from "../../../../components/common/InternalLinks/InternalLinkSection";
import { useInternalLinks } from "../../../../hooks/useInternalLinks";
import { INTERNAL_LINK_SECTIONS } from "../../../../constants/internalLinkSections";
import { guideContent, guideFallback } from "../../shared/infoContent";
import "./GuidePage.css";

/**
 * GuidePage.jsx
 * -----------------------------------------------------------------------
 * Serves both the Travel Guides listing ("/travel-guides") and individual
 * guide articles ("/travel-guides/:slug") from a single component —
 * whichever the ":slug" route param is absent/present decides the mode.
 */
export default function GuidePage() {
  const { slug } = useParams();
  const guides = useInternalLinks(INTERNAL_LINK_SECTIONS.TRAVEL_GUIDES, { limit: 12 });

  // Listing mode: no slug in the URL -> show every guide as a browsable grid.
  if (!slug) {
    return (
      <div className="guide-page">
        <Header />
        <main className="guide-page__main">
          <InternalLinkSection
            title={guides.title}
            description={guides.description}
            links={guides.links}
            headingLevel="h1"
          />
        </main>
      </div>
    );
  }

  // Detail mode: render the requested article + a "more guides" cross-link section.
  const content = guideContent[slug] ?? guideFallback;
  const relatedLinks = guides.links.filter((link) => link.id !== slug).slice(0, 4);

  return (
    <div className="guide-page">
      <Header />
      <main className="guide-page__main">
        <article className="guide-page__content">
          <p className="guide-page__category">{content.category}</p>
          <h1 className="guide-page__title">{content.title}</h1>
          {content.body.map((paragraph, index) => (
            <p key={`${slug}-${index}`} className="guide-page__paragraph">
              {paragraph}
            </p>
          ))}
        </article>

        {relatedLinks.length > 0 && (
          <InternalLinkSection title="More Travel Guides" links={relatedLinks} className="guide-page__related" />
        )}
      </main>
    </div>
  );
}
