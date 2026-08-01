import HotelSearchBar from "../../../components/SearchBar/HotelSearchBar";
import heroImage from "../../../assets/images/hotel-background.jpg";
import Header from "../../../components/common/Header/Header";
import HotelResultsSection from "../../../components/components/HotelResultsSection";
import OffersSection from "../../../components/offers/OffersSection/OffersSection";
import WhyChooseUs from "../../../pages/Visa/modules/VisaLanding/components/WhyChooseUs";
import DestinationCards from "./DestinationCards";
import FooterLinks from "../../../components/common/Hyperlinks/FooterLinks.jsx";

import "./HotelHome.css";
import FAQSection from "../../../components/common/Hyperlinks/FAQSection.jsx";

export default function HotelHome({ hotelSearch, setHotelSearch }) {
  return (
    <>
      <div className="sb-app-bg sb-hotel-home-bg">
        <div className="sb-header-wrapper">
          <Header />
        </div>
        <main className="sb-hotel-search-page">
          <HotelSearchBar
            initialSearch={hotelSearch}
            onSearch={setHotelSearch}
          />
        </main>
      </div>

      <HotelResultsSection />

      <OffersSection />

      {/* <WhyChooseUs pageType="hotels" /> */}

      <DestinationCards
        title="Featured stays"
        subtitle="Popular hotels in top cities"
        limit={8}
      />

      <FooterLinks />

        <WhyChooseUs pageType="hotels" />

      <FAQSection />
    </>
  );
}
