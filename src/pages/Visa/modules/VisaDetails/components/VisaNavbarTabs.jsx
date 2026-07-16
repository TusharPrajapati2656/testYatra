import PropTypes from "prop-types";
import { visaTypeOptions } from "../data/visaData";

export default function VisaNavbarTabs({ selectedVisaType, onVisaTypeChange }) {
  return (
    <nav className="vd-tabs" aria-label="Visa information">
      <a href="#overview">Overview</a>
      <a href="#documents">Documents</a>
      <a href="#process">Process</a>
      <a href="#fees">Fees</a>
      <a href="#faqs">FAQs</a>
      <label className="vd-type-select">
        <span>Visa type</span>
        <select
          value={selectedVisaType}
          onChange={(event) => onVisaTypeChange(event.target.value)}
        >
          {visaTypeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </nav>
  );
}

VisaNavbarTabs.propTypes = {
  selectedVisaType: PropTypes.string.isRequired,
  onVisaTypeChange: PropTypes.func.isRequired,
};