import HotelSearchBar from "../../../components/SearchBar/HotelSearchBar";
import heroImage from "../../../assets/images/hotel-background.jpg";
import Header from "../../../components/common/Header/Header";
import "./HotelHome.css";
import HotelResultsSection from "../../../components/common/commonCards/components/HotelResultsSection";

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
      <div className="hotel-card-section">
        <HotelResultsSection />
      </div>
    </>
  );
}
