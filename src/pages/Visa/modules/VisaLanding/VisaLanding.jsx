import { useNavigate } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import WhyChooseUs from "./components/WhyChooseUs";
import Testimonials from "./components/Testimonials";

import Hero from "./components/Hero";
import SearchBar from "./components/SearchBar";
import SectionHeader from "./components/SectionHeader";
import CountryGrid from "./components/CountryGrid";
import VisaAssistant from "./components/VisaAssistant";

import { useVisaSearch } from "./hooks/useVisaSearch";
import { useSavedCountries } from "./hooks/useSavedCountries";
import { countries } from "./data/countries";

import "./VisaLanding.css";

export default function VisaLanding() {
  const navigate = useNavigate();

  const selectCountry = (id) => navigate(`/visa/details/${id}`);

  const {
    inputRef,
    query,
    active,
    matches,
    showSuggestions,
    updateQuery,
    clearQuery,
    handleKeyDown,
  } = useVisaSearch(countries, selectCountry);

  const { savedIds, toggleSaved } = useSavedCountries();

  const handleViewAllCountries = () => {
    updateQuery("");
    document.querySelector(".vl-countries")?.scrollIntoView({ behavior: "smooth" });
  };

  const focusSearchInput = () => inputRef.current?.focus();

  const handleSearch = () => matches[0] && selectCountry(matches[0].id);

  return (
    <div className="visa-landing">
      <Header />

      <main>
        <Hero />

        <SearchBar
          inputRef={inputRef}
          query={query}
          matches={matches}
          active={active}
          showSuggestions={showSuggestions}
          onQueryChange={updateQuery}
          onKeyDown={handleKeyDown}
          onClear={clearQuery}
          onSearch={handleSearch}
          onSelectCountry={selectCountry}
        />

        <section className="vl-container vl-countries">
          <SectionHeader
            overline="Popular choices"
            title="Popular countries"
            actionLabel="View all countries"
            onAction={handleViewAllCountries}
          />
          <CountryGrid
            countries={countries}
            savedIds={savedIds}
            onToggleSave={toggleSaved}
            onSelectCountry={selectCountry}
          />
        </section>

        <VisaAssistant onFocusSearch={focusSearchInput} />
      </main>

      <section className="why-choose--us">
        <WhyChooseUs pageType="visa" />
      </section>
      <section className="testimonials">
        <Testimonials />
      </section>
    </div>
  );
}
