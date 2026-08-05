import CabSearchBar from "../../../components/SearchBar/CabSearchBar";
import heroImage from "../../../assets/ui/assets/img/menu/car.jpg";
import Header from "../../../components/common/Header/Header";
import { defaultCabSearch } from "../../../pages/Cab/shared/cabData";
import "./CabHome.css";
import CabFleetSection from "../../../components/CabFleetSection";
import OffersSection from "../../../components/offers/OffersSection/OffersSection";
import WhyChooseUs from "../../../pages/Visa/modules/VisaLanding/components/WhyChooseUs";
import FAQSection from "../../../components/common/FAQSection/FAQSection";
import CabInfoSection from "../../../components/CabInfoSection";

export default function CabHome({ cabSearch, setCabSearch }) {
  return (
    <>
      <div
        className="sb-app-bg sb-cab-home-bg"
        style={{
          backgroundImage: `linear-gradient(105deg, rgba(10, 35, 31, .88), rgba(151, 91, 34, .48)), url(${heroImage})`,
        }}
      >
        <Header />
        <main className="sb-cab-search-page">
          <CabSearchBar
            initialSearch={cabSearch || defaultCabSearch}
            onSearch={setCabSearch}
          />
        </main>

        <section className="home-offer-section">
          <OffersSection />
        </section>

        <section className="cab-card-section">
          <CabFleetSection />
        </section>

        <section className="why-choose-us">
          <WhyChooseUs pageType="cabs" />
        </section>

        <CabInfoSection />

        <section className="faq-home-section">
          <FAQSection type="cabs" />
        </section>
      </div>
    </>
  );
}
