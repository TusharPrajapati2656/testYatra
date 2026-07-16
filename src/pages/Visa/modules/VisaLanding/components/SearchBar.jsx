import React from "react";
import SearchSuggestions from "./SearchSuggestions";
import "./SearchBar.css";

/**
 * Destination search section: label, input row (search icon, input, clear
 * and search buttons) plus the suggestions dropdown when there's a query.
 *
 * All state lives in the `useVisaSearch` hook (owned by the parent page);
 * this component is fully controlled via props.
 */
export default function SearchBar({
  inputRef,
  query,
  matches,
  active,
  showSuggestions,
  onQueryChange,
  onKeyDown,
  onClear,
  onSearch,
  onSelectCountry,
}) {
  // Prevent form submission reloads while keeping semantic form submission handling
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <section
      className="vl-search"
      aria-label="Search destination country"
    >
      <div className="vl-search__container">
        <label htmlFor="visa-country-search" className="vl-search__label">
          Destination country
        </label>
        
        <form onSubmit={handleSubmit} className="vl-search__form-row">
          <div className="vl-search__input-wrapper">
            <i className="bi bi-search vl-search__icon" aria-hidden="true" />
            <input
              ref={inputRef}
              id="visa-country-search"
              type="text"
              value={query}
              autoComplete="off"
              placeholder="Where are you travelling to?"
              className="vl-search__input"
              onChange={(event) => onQueryChange(event.target.value)}
              onKeyDown={onKeyDown}
              aria-autocomplete="list"
              aria-controls="visa-suggestions"
              aria-expanded={showSuggestions}
            />
            {query && (
              <button
                className="vl-search__btn-clear"
                type="button"
                onClick={onClear}
                aria-label="Clear search query"
              >
                Clear
              </button>
            )}
          </div>
          
          <button className="vl-search__btn-submit" type="submit">
            Search
          </button>
        </form>

        {showSuggestions && (
          <div className="vl-search__suggestions-portal" id="visa-suggestions">
            <SearchSuggestions
              matches={matches}
              query={query}
              active={active}
              onSelect={onSelectCountry}
            />
          </div>
        )}
      </div>
    </section>
  );
}