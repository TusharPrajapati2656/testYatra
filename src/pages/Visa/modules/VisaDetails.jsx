import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "../../../components/common/Header/Header";
import "./VisaDetails.css";

const visaCountries = {
  "united-states": { name:"United States of America", shortName:"United States", flag:"🇺🇸", type:"Tourist Visa (B1/B2)", image:"https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=1600&q=85", processing:"5 - 7 working days", price:"₹8,160", validity:"Up to 10 years", stay:"Up to 180 days", entry:"Multiple entry" },
  "united-kingdom": { name:"United Kingdom", flag:"🇬🇧", type:"Standard Visitor Visa", image:"https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1600&q=85", processing:"15 - 20 working days", price:"₹10,538", validity:"Up to 6 months", stay:"Up to 180 days", entry:"Multiple entry" },
  canada: { name:"Canada", flag:"🇨🇦", type:"Visitor Visa", image:"https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&fit=crop&w=1600&q=85", processing:"10 - 15 working days", price:"₹9,743", validity:"Up to 10 years", stay:"Up to 180 days", entry:"Multiple entry" },
  australia: { name:"Australia", flag:"🇦🇺", type:"Visitor Visa", image:"https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?auto=format&fit=crop&w=1600&q=85", processing:"7 - 10 working days", price:"₹7,620", validity:"Up to 12 months", stay:"Up to 90 days", entry:"Multiple entry" },
  schengen: { name:"Schengen (Europe)", flag:"🇪🇺", type:"Short Stay Visa", image:"https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1600&q=85", processing:"15 - 30 working days", price:"₹6,180", validity:"Up to 180 days", stay:"Up to 90 days", entry:"Multiple entry" },
};
const fallback = { name:"International Visa", flag:"🌍", type:"Tourist Visa", image:"https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=85", processing:"7 - 10 working days", price:"₹5,999", validity:"As per approval", stay:"Up to 90 days", entry:"Multiple entry" };
const documents = ["Valid passport with at least six months validity", "Completed visa application form", "Recent passport-size photographs", "Proof of accommodation and return travel", "Bank statements for the last three months"];
const process = ["Search Country", "Fill Application", "Upload Documents", "Pay Fees", "Verification", "Visa Approved"];
const faqs = ["How long does it take to get a tourist visa?", "How much bank balance is required for this visa?", "Can I extend my tourist visa?", "Is an interview mandatory for this visa?"];
const visaTypeOptions = [
  { value: "Tourist Visa", label: "Tourist visa", note: "Leisure, visits & short stays" },
  { value: "Business Visa", label: "Business visa", note: "Meetings, events & work travel" },
  { value: "Student Visa", label: "Student visa", note: "Study at an approved institution" },
  { value: "Transit Visa", label: "Transit visa", note: "Connecting through the country" },
];

function DetailIcon({ icon, label, value }) { return <div className="vd-stat"><span><i className={`bi ${icon}`} /></span><small>{label}</small><strong>{value}</strong></div>; }
function Accordion({ question, open, onClick }) { return <div className={`vd-faq ${open ? "is-open" : ""}`}><button onClick={onClick} aria-expanded={open}>{question}<i className={`bi bi-chevron-${open ? "up" : "down"}`} /></button><div className="vd-faq-answer"><p>Requirements can vary based on your travel history and application. Our visa specialists will guide you through the current documentation and next steps.</p></div></div>; }

export default function VisaDetails() {
  const { countryId } = useParams();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(null);
  const [selectedVisaType, setSelectedVisaType] = useState("Tourist Visa");
  const visa = visaCountries[countryId] || fallback;
  const applicationStart = () => navigate(`/visa/information?country=${encodeURIComponent(visa.name)}&type=${encodeURIComponent(selectedVisaType)}`);
  return <div className="visa-details"><Header /><main className="vd-container"><nav className="vd-breadcrumb" aria-label="Breadcrumb"><Link to="/visa">Visa</Link><i className="bi bi-chevron-right" /><span>{visa.name}</span></nav>
    <section className="vd-hero"><img className="vd-hero-image" src={visa.image} alt="" /><div className="vd-hero-overlay" /><div className="vd-hero-content"><span className="vd-country-flag">{visa.flag}</span><div><h1>{visa.name}</h1><span className="vd-visa-badge"><i className="bi bi-passport" /> {selectedVisaType}</span></div><p>Apply with confidence and explore unforgettable cities, local experiences, and breathtaking landmarks.</p></div><div className="vd-stat-grid"><DetailIcon icon="bi-card-text" label="Visa type" value={selectedVisaType} /><DetailIcon icon="bi-hourglass-split" label="Stay duration" value={visa.stay} /><DetailIcon icon="bi-calendar4-week" label="Visa validity" value={visa.validity} /><DetailIcon icon="bi-clock-history" label="Processing time" value={visa.processing} /><DetailIcon icon="bi-box-arrow-in-right" label="Entry type" value={visa.entry} /><DetailIcon icon="bi-currency-rupee" label="Visa fee from" value={visa.price} /></div></section>
    <div className="vd-layout"><div className="vd-content"><nav className="vd-tabs" aria-label="Visa information"><a href="#overview">Overview</a><a href="#documents">Documents</a><a href="#process">Process</a><a href="#fees">Fees</a><a href="#faqs">FAQs</a><label className="vd-type-select"><span>Visa type</span><select value={selectedVisaType} onChange={(event) => setSelectedVisaType(event.target.value)}>{visaTypeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label></nav>
      <section id="overview" className="vd-section"><h2><i className="bi bi-info-circle" /> Visa overview</h2><p>The {visa.name} {visa.type} lets you travel for tourism, visiting family and friends, or other short-term activities. Complete your application online and get expert document support from start to finish.</p></section>
      <section className="vd-section"><h2><i className="bi bi-person-check" /> Eligibility</h2><div className="vd-check-grid"><p><i className="bi bi-check2" /> Valid passport from your country of residence</p><p><i className="bi bi-check2" /> Proof of enough funds for your stay</p><p><i className="bi bi-check2" /> Intent to return after your trip</p><p><i className="bi bi-check2" /> Clear travel itinerary</p></div></section>
      <section id="documents" className="vd-section"><h2><i className="bi bi-file-earmark-text" /> Required documents</h2><ul className="vd-documents">{documents.map((item) => <li key={item}>{item}</li>)}</ul></section>
      <section id="process" className="vd-section"><h2><i className="bi bi-diagram-3" /> Visa process timeline</h2><div className="vd-timeline">{process.map((item,index) => <div key={item} className="vd-step"><span>{index + 1}</span><strong>{item}</strong>{index < process.length - 1 && <i className="bi bi-arrow-right" />}</div>)}</div></section>
      <section id="fees" className="vd-section"><h2><i className="bi bi-receipt" /> Fees breakdown</h2><div className="vd-fees"><div><span>Government visa fee</span><strong>{visa.price}</strong></div><div><span>Service & document review</span><strong>₹999</strong></div><div><span>Taxes</span><strong>₹180</strong></div><div className="vd-fee-total"><span>Estimated total</span><strong>{visa.price.replace(/[^0-9,]/g, "") === "8,160" ? "₹9,339" : "From " + visa.price}</strong></div></div></section>
      <section id="faqs" className="vd-section"><h2><i className="bi bi-question-circle" /> Frequently asked questions</h2>{faqs.map((question, index) => <Accordion key={question} question={question} open={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? null : index)} />)}</section>
      <section className="vd-section"><h2>Related countries</h2><div className="vd-related"><Link to="/visa/details/canada">🇨🇦 Canada <i className="bi bi-arrow-up-right" /></Link><Link to="/visa/details/united-kingdom">🇬🇧 United Kingdom <i className="bi bi-arrow-up-right" /></Link><Link to="/visa/details/australia">🇦🇺 Australia <i className="bi bi-arrow-up-right" /></Link></div></section>
    </div><aside className="vd-apply-card"><span className="vd-overline">Ready to travel?</span><h2>Apply for {selectedVisaType}</h2><p>Select a visa type from the tabs above, then continue with your application.</p><div><span>Visa fee from</span><strong>{visa.price}</strong></div><button onClick={applicationStart}>Continue with {selectedVisaType} <i className="bi bi-arrow-right" /></button><small><i className="bi bi-shield-check" /> Secure application · Expert support</small></aside></div>
  </main></div>;
}
