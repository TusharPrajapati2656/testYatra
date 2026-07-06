import { useNavigate } from "react-router-dom";
import FlightSearchBar from "../../../NewFiles/FlightSearchBar";
import HotelSearchBar from "../../../components/HotelSearchBar";
import heroImage from "../../../assets/images/plane.jpg";
import { flights } from "../../shared/bookingData";
import Brand from "../Brand/Brand";
import Header from "../Header/Header";
import SearchForm from "../SearchForm/SearchForm";
import "./Home.css";
import TopDestinations from "./TopDestinations";

export default function Home({ search, setSearch }) {
  const navigate = useNavigate();
  const submit = () => navigate("/flights");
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
          {/* <HotelSearchBar/> */}
        </div>
      </section>
      <TopDestinations />
    </div>
  );
}
