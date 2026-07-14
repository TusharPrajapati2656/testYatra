import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../components/common/Header/Header";
import "./VisaLanding.css";

const countries = [
  { id: "united-states", name: "United States", flag: "🇺🇸", type: "Tourist Visa (B1/B2)", processing: "5 - 7 days", price: "₹8,160", image: "https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=900&q=85" },
  { id: "united-kingdom", name: "United Kingdom", flag: "🇬🇧", type: "Standard Visitor Visa", processing: "15 - 20 days", price: "₹10,538", image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=900&q=85" },
  { id: "canada", name: "Canada", flag: "🇨🇦", type: "Visitor Visa", processing: "10 - 15 days", price: "₹9,743", image: "https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&fit=crop&w=900&q=85" },
  { id: "australia", name: "Australia", flag: "🇦🇺", type: "Visitor Visa", processing: "7 - 10 days", price: "₹7,620", image: "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?auto=format&fit=crop&w=900&q=85" },
  { id: "schengen", name: "Schengen (Europe)", flag: "🇪🇺", type: "Short Stay Visa", processing: "15 - 30 days", price: "₹6,180", image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=85" },
  { id: "germany", name: "Germany", flag: "🇩🇪", type: "Schengen Visa", processing: "15 - 20 days", price: "₹6,180", image: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=900&q=85" },
  { id: "france", name: "France", flag: "🇫🇷", type: "Schengen Visa", processing: "15 - 30 days", price: "₹6,180", image: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=900&q=85" },
  { id: "italy", name: "Italy", flag: "🇮🇹", type: "Schengen Visa", processing: "15 - 30 days", price: "₹6,180", image: "https://images.unsplash.com/photo-1529260830199-42c24126f198?auto=format&fit=crop&w=900&q=85" },
  { id: "japan", name: "Japan", flag: "🇯🇵", type: "Tourist Visa", processing: "5 - 7 days", price: "₹1,950", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=85" },
  { id: "singapore", name: "Singapore", flag: "🇸🇬", type: "Tourist eVisa", processing: "3 - 5 days", price: "₹2,600", image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=85" },
  { id: "thailand", name: "Thailand", flag: "🇹🇭", type: "Tourist Visa", processing: "5 - 7 days", price: "₹2,500", image: "https://images.unsplash.com/photo-1506665531195-3566af2b4dfa?auto=format&fit=crop&w=900&q=85" },
  { id: "uae", name: "United Arab Emirates", flag: "🇦🇪", type: "Tourist eVisa", processing: "3 - 5 days", price: "₹3,499", image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=85" },
];

function markMatch(name, query) {
  const start = name.toLowerCase().indexOf(query.toLowerCase());
  if (!query || start < 0) return name;
  return <>{name.slice(0, start)}<mark>{name.slice(start, start + query.length)}</mark>{name.slice(start + query.length)}</>;
}

function CountryCard({ country, saved, onToggle, onSelect }) {
  return <article className="vl-country-card">
    <div className="vl-country-image"><img src={country.image} alt="" /><span className="vl-flag">{country.flag}</span><span className="vl-evisa">e-Visa available</span></div>
    <div className="vl-card-body"><h3>{country.name}</h3><p className="vl-card-type">{country.type}</p>
      <p><i className="bi bi-clock" /> Processing: {country.processing}</p><p><i className="bi bi-currency-rupee" /> From {country.price}</p>
      <div className="vl-card-actions"><button className="vl-outline-button" onClick={() => onSelect(country.id)}>View details</button><button className={`vl-save ${saved ? "is-saved" : ""}`} aria-label={`Save ${country.name}`} aria-pressed={saved} onClick={() => onToggle(country.id)}><i className={`bi bi-heart${saved ? "-fill" : ""}`} /></button></div>
    </div>
  </article>;
}

export default function VisaLanding() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const [saved, setSaved] = useState([]);
  const matches = useMemo(() => countries.filter((country) => country.name.toLowerCase().includes(query.trim().toLowerCase())), [query]);
  const showSuggestions = query.trim().length > 0;
  const selectCountry = (id) => navigate(`/visa/details/${id}`);
  const handleKeyDown = (event) => {
    if (!matches.length) return;
    if (event.key === "ArrowDown") { event.preventDefault(); setActive((value) => Math.min(value + 1, matches.length - 1)); }
    if (event.key === "ArrowUp") { event.preventDefault(); setActive((value) => Math.max(value - 1, 0)); }
    if (event.key === "Enter") { event.preventDefault(); selectCountry(matches[active >= 0 ? active : 0].id); }
    if (event.key === "Escape") { setQuery(""); setActive(-1); }
  };
  const updateQuery = (value) => { setQuery(value); setActive(-1); };
  const toggleSaved = (id) => setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  return <div className="visa-landing"><Header />
    <main>
      <section className="vl-hero"><div className="vl-container vl-hero-inner"><div className="vl-hero-copy"><span className="vl-overline">Visa made simple</span><h1>Search Visa</h1><p>Find visa requirements, fees, and apply easily for your dream destination.</p></div><div className="vl-hero-art" aria-hidden="true"><span className="vl-plane">✈</span><span className="vl-route" /><span className="vl-landmarks">🗽&nbsp; 🗼&nbsp; 🏰</span></div></div></section>
      <section className="vl-container vl-search-section" aria-label="Search destination country"><label htmlFor="visa-country-search">Destination country</label><div className="vl-search-row"><i className="bi bi-search" /><input ref={inputRef} id="visa-country-search" value={query} autoComplete="off" placeholder="Search destination country" onChange={(event) => updateQuery(event.target.value)} onKeyDown={handleKeyDown} aria-autocomplete="list" aria-controls="visa-suggestions" aria-expanded={showSuggestions} /><button className="vl-clear" type="button" onClick={() => { setQuery(""); inputRef.current?.focus(); }} disabled={!query}>Clear</button><button className="vl-search-button" type="button" onClick={() => matches[0] && selectCountry(matches[0].id)}>Search</button></div>
        {showSuggestions && <ul id="visa-suggestions" className="vl-suggestions" role="listbox">{matches.length ? matches.slice(0, 6).map((country, index) => <li key={country.id} role="option" aria-selected={active === index} className={active === index ? "is-active" : ""} onMouseDown={() => selectCountry(country.id)}><span>{country.flag}</span>{markMatch(country.name, query)}<small>{country.type}</small></li>) : <li className="vl-no-result"><i className="bi bi-search" /> No destinations match “{query}”.</li>}</ul>}
      </section>
      <section className="vl-container vl-countries"><div className="vl-section-heading"><div><span className="vl-overline">Popular choices</span><h2>Popular countries</h2></div><button type="button" onClick={() => { setQuery(""); document.querySelector(".vl-countries")?.scrollIntoView({ behavior: "smooth" }); }}>View all countries <i className="bi bi-arrow-right" /></button></div><div className="vl-card-grid">{countries.map((country) => <CountryCard key={country.id} country={country} saved={saved.includes(country.id)} onToggle={toggleSaved} onSelect={selectCountry} />)}</div></section>
      <section className="vl-container"><div className="vl-assistant"><span className="vl-assistant-icon"><i className="bi bi-passport" /></span><div><h2>Not sure which visa you need?</h2><p>Answer a few questions and we’ll help you find the right visa.</p></div><button className="vl-outline-button" onClick={() => inputRef.current?.focus()}>Visa assistant <i className="bi bi-arrow-right" /></button></div></section>
    </main>
  </div>;
}
