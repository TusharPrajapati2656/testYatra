import React from "react";
import { Link } from "react-router-dom";
import { footerLinksData } from "../../../data/footerLinksData";
import "./FooterLinks.css";

/* ==========================================================================
   HyperlinkFooter Component
   Iterates through structured footer data to render semantic navigation.
   Handles complex routing actions (Search Initialization vs Direct Linking).
   ========================================================================== */

export default function HyperlinkFooter() {
  /**
   * Generates the appropriate `<Link>` or `<a>` element based on link type.
   */
  const renderLink = (type, item) => {
    switch (type) {
      case "route":
        return (
          <Link to={item.path} className="hyperlink__anchor">
            {item.label}
          </Link>
        );

      case "search":
        return (
          <Link
            to={`/hotel-search-results?city=${encodeURIComponent(item.targetLocation)}`}
            state={{
              city: item.targetLocation,
              destination: item.targetLocation,
            }}
            className="hyperlink__anchor"
          >
            {item.label}
          </Link>
        );

      case "hotel":
        return (
          <Link to={`/hotels/${item.code}`} className="hyperlink__anchor">
            {item.label}
          </Link>
        );

      case "hash":
      default:
        return (
          <a href="#" className="hyperlink__anchor">
            {item.label}
          </a>
        );
    }
  };

  return (
    <nav className="hyperlink" aria-label="Secondary Navigation">
      {footerLinksData.map((section) => (
        <section key={section.id} className="hyperlink__section">
          <h3 className="hyperlink__heading">{section.heading}</h3>
          <ul className="hyperlink__list">
            {section.links.map((link, index) => (
              <li key={`${section.id}-${index}`} className="hyperlink__item">
                {renderLink(section.type, link)}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}
