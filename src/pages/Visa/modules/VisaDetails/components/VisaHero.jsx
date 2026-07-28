import { Link, useNavigate, useParams } from "react-router-dom";
import PropTypes from "prop-types";
import DetailIcon from "./DetailIcon";
import Header from "../../../../../components/common/Header/Header";

export default function VisaHero({ visa, selectedVisaType }) {
  return (
    <section className="vd-hero">
      <img className="vd-hero-image" src={visa.image} alt="" />
      <Header transparent />
      
      <div className="vd-hero-overlay" />
      <div className="vd-hero-content">
        <div>
          
        {/* Breadcrumbs */}
        <nav className="vd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/visa">Visa</Link>
          <i className="bi bi-chevron-right" />
          <span>{visa.name}</span>
        </nav>
          <h1>{visa.name}</h1>
          <span className="vd-visa-badge">
            <i className="bi bi-passport" /> {selectedVisaType}
          </span>
        </div>
        <p>
          Apply with confidence and explore unforgettable cities, local
          experiences, and breathtaking landmarks.
        </p>
      </div>
      <div className="vd-stat-grid">
        <DetailIcon icon="bi-card-text" label="Visa type" value={selectedVisaType} />
        <DetailIcon icon="bi-hourglass-split" label="Stay duration" value={visa.stay} />
        <DetailIcon icon="bi-calendar4-week" label="Visa validity" value={visa.validity} />
        <DetailIcon icon="bi-clock-history" label="Processing time" value={visa.processing} />
        <DetailIcon icon="bi-box-arrow-in-right" label="Entry type" value={visa.entry} />
        <DetailIcon icon="bi-currency-rupee" label="Visa fee from" value={visa.price} />
      </div>
    </section>
  );
}

VisaHero.propTypes = {
  visa: PropTypes.shape({
    image: PropTypes.string.isRequired,
    flag: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    stay: PropTypes.string.isRequired,
    validity: PropTypes.string.isRequired,
    processing: PropTypes.string.isRequired,
    entry: PropTypes.string.isRequired,
    price: PropTypes.string.isRequired,
  }).isRequired,
  selectedVisaType: PropTypes.string.isRequired,
};