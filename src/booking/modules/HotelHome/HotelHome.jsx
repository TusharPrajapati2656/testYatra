import HotelSearchBar from "../../../components/HotelSearchBar";
import heroImage from "../../../assets/images/hotel-background.jpg";
import Header from "../Header/Header";
import "./HotelHome.css";
import HotelBottom from "./HotelBottom";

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
      <div>
        <HotelBottom />
      </div>
    </>
  );
}
