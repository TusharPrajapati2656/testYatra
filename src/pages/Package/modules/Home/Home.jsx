import "./Home.css";
import PackageSearchBar from "../../../../components/SearchBar/PackageSearchBar";
import DealsSection from "./DealsSection";
import Header from "../../../../components/common/Header/Header";
import FeaturedPackages from "../../../../components/components/FeaturedPackages";
import InternalLinkSection from "../../../../components/common/InternalLinks/InternalLinkSection";
import PopularLinks from "../../../../components/common/PopularLinks/PopularLinks";
import { useInternalLinks } from "../../../../hooks/useInternalLinks";
import { INTERNAL_LINK_SECTIONS } from "../../../../constants/internalLinkSections";
import OffersSection from "../../../../components/offers/OffersSection/OffersSection";
import WhyChooseUs from "../../../Visa/modules/VisaLanding/components/WhyChooseUs";

export default function Home({ search, setSearch }) {
  const popularPackages = useInternalLinks(INTERNAL_LINK_SECTIONS.PACKAGES, {
    limit: 6,
  });
  const packageDestinations = useInternalLinks(
    INTERNAL_LINK_SECTIONS.PACKAGE_DESTINATIONS,
    { limit: 8 },
  );

  return (
    <>
      <main className="pb-page">
        <Header transparent />
        <section className="home-search-section">
          <PackageSearchBar initialSearch={search} onSearch={setSearch} />
        </section>
      </main>

      <section className="home-offer-section">
        <OffersSection />
      </section>
     <DealsSection />
      <FeaturedPackages />
     

      <section className="why-choose--us">
        <WhyChooseUs pageType="packages"/>
      </section>


      <InternalLinkSection
        title={popularPackages.title}
        description={popularPackages.description}
      >
        <PopularLinks
          links={popularPackages.links}
          ariaLabel={popularPackages.title}
        />
      </InternalLinkSection>

      <InternalLinkSection
        title={packageDestinations.title}
        description={packageDestinations.description}
      >
        <PopularLinks
          links={packageDestinations.links}
          ariaLabel={packageDestinations.title}
        />
      </InternalLinkSection>
    </>
  );
}
