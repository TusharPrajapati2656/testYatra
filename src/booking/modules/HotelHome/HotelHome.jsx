import HotelSearchBar from "../../../components/SearchBar/HotelSearchBar";
import heroImage from "../../../assets/images/hotel-background.jpg";
import Header from "../../../components/common/Header/Header";
import "./HotelHome.css";
import HotelResultsSection from "../../../components/common/commonCards/components/HotelResultsSection";
import OffersSection from "../../../components/offers/OffersSection/OffersSection";
import WhyChooseUs from "../../../pages/Visa/modules/VisaLanding/components/WhyChooseUs";

export default function HotelHome({ hotelSearch, setHotelSearch }) {
  return (
    <>
      <div
        className="sb-app-bg sb-hotel-home-bg"
        style={{
          backgroundImage: `url(${heroImage})`,
        }}
      >
        <Header />
        <main className="sb-hotel-search-page">
          <HotelSearchBar
            initialSearch={hotelSearch}
            onSearch={setHotelSearch}
          />
        </main>
      </div>

      <section className="home-offer-section">
        <OffersSection />
      </section>

      <section className="hotel-card-section">
        <HotelResultsSection />
      </section>

      <section className="why-choose--us">
        <WhyChooseUs pageType="hotels" />
      </section>
    </>
  );
}
