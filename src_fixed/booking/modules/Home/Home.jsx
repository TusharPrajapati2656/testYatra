import FlightSearchBar from "../../../NewFiles/FlightSearchBar";
import heroImage from "../../../assets/images/plane.jpg";
import Header from "../Header/Header";
import "./Home.css";
import TopDestinations from "./TopDestinations";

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
      <TopDestinations search={search} setSearch={setSearch} />
    </div>
  );
}
