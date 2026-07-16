import CountryCard from "./CountryCard";
import "./CountryGrid.css";

/**
 * Responsive grid of CountryCard items.
 *
 * @param {object} props
 * @param {Array<object>} props.countries - Countries to render.
 * @param {string[]} props.savedIds - Ids of currently saved countries.
 * @param {(id: string) => void} props.onToggleSave
 * @param {(id: string) => void} props.onSelectCountry
 */
export default function CountryGrid({
  countries,
  savedIds,
  onToggleSave,
  onSelectCountry,
}) {
  return (
    <div className="vl-card-grid">
      {countries.map((country) => (
        <CountryCard
          key={country.id}
          country={country}
          saved={savedIds.includes(country.id)}
          onToggleSave={onToggleSave}
          onSelect={onSelectCountry}
        />
      ))}
    </div>
  );
}
