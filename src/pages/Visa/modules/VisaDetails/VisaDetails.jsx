import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";

// Static Layout Subcomponents
import VisaHero from "./components/VisaHero";
import VisaNavbarTabs from "./components/VisaNavbarTabs";
import EligibilityGrid from "./components/EligibilityGrid";
import RequiredDocuments from "./components/RequiredDocuments";
import VisaTimeline from "./components/VisaTimeline";
import FeesBreakdown from "./components/FeesBreakdown";
import VisaApplyCard from "./components/VisaApplyCard";
import Accordion from "./components/Accordion";
import WhyChooseUs from "../VisaLanding/components/WhyChooseUs";

// Data & Helpers
import {
  visaCountries,
  fallbackVisa,
  visaFaqsList,
  relatedCountries,
} from "./data/visaData";
import "./VisaDetails.css";

function VisaOverview({ visa }) {
  return (
    <section id="overview" className="vd-section">
      <h2>
        <i className="bi bi-info-circle" /> Visa overview
      </h2>
      <p>
        The {visa.name} {visa.type} lets you travel for tourism, visiting
        family and friends, or other short-term activities. Complete your
        application online and get expert document support from start to
        finish.
      </p>
    </section>
  );
}

function VisaFAQ({ openFaq, onToggle }) {
  return (
    <section id="faqs" className="vd-section">
      <h2>
        <i className="bi bi-question-circle" /> Frequently asked questions
      </h2>
      {visaFaqsList.map((question, index) => (
        <Accordion
          key={question}
          question={question}
          open={openFaq === index}
          onClick={() => onToggle(index)}
        />
      ))}
    </section>
  );
}

export default function VisaDetails() {
  const { countryId } = useParams();
  const navigate = useNavigate();

  // States
  const [openFaq, setOpenFaq] = useState(null);
  const [selectedVisaType, setSelectedVisaType] = useState("Tourist Visa");

  // Domain Resolve
  const visa = visaCountries[countryId] || fallbackVisa;

  // Handlers
  const handleApplicationStart = () => {
    navigate(
      `/visa/information?country=${encodeURIComponent(visa.name)}&type=${encodeURIComponent(selectedVisaType)}`,
    );
  };

  const handleFaqToggle = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="visa-details">
      <Header />
      <main className="vd-container">
        {/* Breadcrumbs */}
        <nav className="vd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/visa">Visa</Link>
          <i className="bi bi-chevron-right" />
          <span>{visa.name}</span>
        </nav>

        {/* Hero Banner Component */}
        <VisaHero visa={visa} selectedVisaType={selectedVisaType} />

        {/* Split Dynamic Main View Layout */}
        <div className="vd-layout">
          <div className="vd-content">
            {/* Header Tabs Navigation Options */}
            <VisaNavbarTabs
              selectedVisaType={selectedVisaType}
              onVisaTypeChange={setSelectedVisaType}
            />

            {/* Section: Overview */}
            <VisaOverview visa={visa} />

            {/* Section: Eligibility Checklists */}
            <EligibilityGrid />

            {/* Section: Document Directives */}
            <RequiredDocuments />

            {/* Section: Dynamic Workflow Timelines */}
            <VisaTimeline />

            {/* Section: Pricing breakdowns */}
            <FeesBreakdown visaPrice={visa.price} />

            {/* Section: FAQs Accordions */}
            <VisaFAQ openFaq={openFaq} onToggle={handleFaqToggle} />

            {/* Section: Navigation Routing Anchors */}
            <section className="vd-section">
              <h2>Related countries</h2>
              <div className="vd-related">
                {relatedCountries.map((country) => (
                  <Link key={country.path} to={country.path}>
                    {country.flag} {country.label}{" "}
                    <i className="bi bi-arrow-up-right" />
                  </Link>
                ))}
              </div>
            </section>
            <section className="why-choose--us">
              <WhyChooseUs />
            </section>
          </div>

          {/* Sticky Side Payment Action Widget Sidebar */}
          <VisaApplyCard
            selectedVisaType={selectedVisaType}
            visaPrice={visa.price}
            onApply={handleApplicationStart}
          />
        </div>
      </main>
    </div>
  );
}
