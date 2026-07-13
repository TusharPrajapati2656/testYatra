import FlightSearchBar from "../../../components/SearchBar/FlightSearchBar";
import heroImage from "../../../assets/images/plane.jpg";
import Header from "../../../components/common/Header/Header";
import DestinationsSection from "../../../components/common/commonCards/components/DestinationsSection";
import "./Home.css";


export default function Home({ search, setSearch }) {
  return (
    <div className="sb-page">
      <section
        className="sb-hero"
        style={{
          backgroundImage: `linear-gradient(105deg, rgba(7, 25, 55, .92), rgba(13, 72, 111, .56)), url(${heroImage})`,
        }}
      >
        <Header transparent />
        <div className="sb-home-search">
          <FlightSearchBar initialSearch={search} onSearch={setSearch} />
        </div>
      </section>
      <section className="flight-card-section">
        <DestinationsSection />
      </section>
    </div>
  );
}
