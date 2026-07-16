import OutlineButton from "./OutlineButton";
import "./CountryCard.css";

/**
 * Card presenting a single destination country: image, flag, e-visa badge,
 * key facts, and actions to view details or save/unsave the destination.
 *
 * @param {object} props
 * @param {object} props.country - Country data (id, name, flag, type, processing, price, image).
 * @param {boolean} props.saved - Whether this country is currently saved.
 * @param {(id: string) => void} props.onToggleSave - Toggles the saved state.
 * @param {(id: string) => void} props.onSelect - Navigates to the country's detail page.
 */
export default function CountryCard({ country, saved, onToggleSave, onSelect }) {
  return (
    <article className="vl-country-card">
      <div className="vl-country-image">
        <img src={country.image} alt="" />
        <span className="vl-flag">{country.flag}</span>
        <span className="vl-evisa">e-Visa available</span>
      </div>
      <div className="vl-card-body">
        <h3>{country.name}</h3>
        <p className="vl-card-type">{country.type}</p>
        <p>
          <i className="bi bi-clock" /> Processing: {country.processing}
        </p>
        <p>
          <i className="bi bi-currency-rupee" /> From {country.price}
        </p>
        <div className="vl-card-actions">
          <OutlineButton onClick={() => onSelect(country.id)}>
            View details
          </OutlineButton>
          <button
            className={`vl-save ${saved ? "is-saved" : ""}`}
            aria-label={`Save ${country.name}`}
            aria-pressed={saved}
            onClick={() => onToggleSave(country.id)}
          >
            <i className={`bi bi-heart${saved ? "-fill" : ""}`} />
          </button>
        </div>
      </div>
    </article>
  );
}
