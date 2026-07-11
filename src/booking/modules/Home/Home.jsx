import FlightSearchBar from "../../../components/SearchBar/FlightSearchBar";
import heroImage from "../../../assets/images/plane.jpg";
import Header from "../../../components/common/Header/Header";
import "./Home.css";
import TopDestinations from "./TopDestinations";
import DestinationGrid from "../../../components/common/commonCards/components//DestinationsGrid";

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
        <div className="destinations-header">
          <div>
            <div>
              <h2 className="section-title">Top Destinations</h2>
              <p className="section-subtitle">
                Explore the most loved destinations around the world
              </p>
            </div>
          </div>
          <a
            href="/flights"
            className="view-all-link"
            onClick={(e) => {
              e.preventDefault();
              navigate("/flights");
            }}
          >
            View all destinations →
          </a>
        </div>
      </section>
      <DestinationGrid />
    </div>
  );
}
