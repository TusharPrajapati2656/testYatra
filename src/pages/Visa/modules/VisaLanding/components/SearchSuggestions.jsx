import { markMatch } from "../utils/markMatch";
import "./SearchSuggestions.css";

/**
 * Dropdown list of matching countries (or a "no results" row) rendered
 * below the search input.
 *
 * @param {object} props
 * @param {Array<object>} props.matches - Filtered countries to display (max 6 shown).
 * @param {string} props.query - Current search query, used for match highlighting.
 * @param {number} props.active - Index of the keyboard-highlighted option, -1 if none.
 * @param {(id: string) => void} props.onSelect - Called with the country id when chosen.
 */
export default function SearchSuggestions({ matches, query, active, onSelect }) {
  return (
    <ul id="visa-suggestions" className="vl-suggestions" role="listbox">
      {matches.length ? (
        matches.slice(0, 6).map((country, index) => (
          <li
            key={country.id}
            role="option"
            aria-selected={active === index}
            className={active === index ? "is-active" : ""}
            onMouseDown={() => onSelect(country.id)}
          >
            <span>{country.flag}</span>
            {markMatch(country.name, query)}
            <small>{country.type}</small>
          </li>
        ))
      ) : (
        <li className="vl-no-result">
          <i className="bi bi-search" /> No destinations match “{query}”.
        </li>
      )}
    </ul>
  );
}
