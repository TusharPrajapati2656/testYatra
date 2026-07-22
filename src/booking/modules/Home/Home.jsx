import FlightSearchBar from "../../../components/SearchBar/FlightSearchBar";
import heroImage from "../../../assets/images/plane.jpg";
import Header from "../../../components/common/Header/Header";
// import DestinationsSection from "../../../components/common/commonCards/components/DestinationsSection";
import DestinationsSection from "../../../components/components/DestinationsSection";;
import InternalLinkSection from "../../../components/common/InternalLinks/InternalLinkSection";
import PopularRoutes from "../../../components/common/PopularRoutes/PopularRoutes";
import PopularLinks from "../../../components/common/PopularLinks/PopularLinks";
import { useInternalLinks } from "../../../hooks/useInternalLinks";
import { INTERNAL_LINK_SECTIONS } from "../../../constants/internalLinkSections";
import "./Home.css";
import OffersSection from "../../../components/offers/OffersSection/OffersSection";
import WhyChooseUs from "../../../pages/Visa/modules/VisaLanding/components/WhyChooseUs";

export default function Home({ search, setSearch }) {
  const popularRoutes = useInternalLinks(INTERNAL_LINK_SECTIONS.FLIGHT_ROUTES, {
    limit: 12,
  });
  const popularAirports = useInternalLinks(INTERNAL_LINK_SECTIONS.AIRPORTS, {
    limit: 10,
  });

  return (
    <div className="sb-page">
      <main
        className="sb-hero"
        style={{
          backgroundImage: `linear-gradient(105deg, rgba(7, 25, 55, .92), rgba(13, 72, 111, .56)), url(${heroImage})`,
        }}
      >
        <Header transparent />
        <div className="sb-home-search">
          <FlightSearchBar initialSearch={search} onSearch={setSearch} />
        </div>
      </main>

      <section className="home-offer-section">
        <OffersSection />
      </section>
      <section className="flight-card-section">
        <DestinationsSection />
      </section>

      <section className="why-choose--us">
        <WhyChooseUs pageType="flights" />
      </section>

      <InternalLinkSection
        title={popularRoutes.title}
        description={popularRoutes.description}
      >
        <PopularRoutes
          routes={popularRoutes.links}
          ariaLabel={popularRoutes.title}
        />
      </InternalLinkSection>

      <InternalLinkSection
        title={popularAirports.title}
        description={popularAirports.description}
      >
        <PopularLinks
          links={popularAirports.links}
          ariaLabel={popularAirports.title}
        />
      </InternalLinkSection>
    </div>
  );
}
