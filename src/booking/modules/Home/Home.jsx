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
      {/* <section className="sb-section" id="offers">
        <div className="sb-section-title">
          <div>
            <span>LIMITED-TIME SAVINGS</span>
            <h2>Offers you'll love</h2>
          </div>
          <button>
            View all offers <i className="bi bi-arrow-right" />
          </button>
        </div>
        <div className="sb-offer-grid">
          <article className="sb-offer sb-offer-blue">
            <span>DOMESTIC FLIGHTS</span>
            <h3>Up to 15% off</h3>
            <p>
              Use code <b>YatraB2B15</b>
            </p>
            <button onClick={submit}>Book now</button>
          </article>
          <article className="sb-offer sb-offer-orange">
            <span>WEEKEND ESCAPE</span>
            <h3>Goa fares from ₹2,799</h3>
            <p>Sun, sand and savings await.</p>
            <button
              onClick={() => {
                setSearch({ ...search, to: "GOI" });
                submit();
              }}
            >
              Explore Goa
            </button>
          </article>
          <article className="sb-offer sb-offer-dark">
            <span>ZERO CONVENIENCE FEE</span>
            <h3>Pay less with UPI</h3>
            <p>Available on your first booking.</p>
            <button onClick={submit}>Grab the deal</button>
          </article>
        </div>
      </section>
      <section className="sb-confidence" id="support">
        <div>
          <i className="bi bi-shield-check" />
          <span>
            <b>Secure booking</b>
            <small>Your payments are protected</small>
          </span>
        </div>
        <div>
          <i className="bi bi-headset" />
          <span>
            <b>24/7 support</b>
            <small>We're here whenever you need us</small>
          </span>
        </div>
        <div>
          <i className="bi bi-tag" />
          <span>
            <b>Transparent fares</b>
            <small>No surprises at checkout</small>
          </span>
        </div>
        <div>
          <i className="bi bi-lightning-charge" />
          <span>
            <b>Instant confirmation</b>
            <small>Tickets delivered in seconds</small>
          </span>
        </div>
      </section> */}
      <TopDestinations />
    </div>
  );
}
