import PropTypes from "prop-types";

export default function VisaApplyCard({ selectedVisaType, visaPrice, onApply }) {
  return (
    <aside className="vd-apply-card">
      <span className="vd-overline">Ready to travel?</span>
      <h2>Apply for {selectedVisaType}</h2>
      <p>
        Select a visa type from the tabs above, then continue with your
        application.
      </p>
      <div>
        <span>Visa fee from</span>
        <strong>{visaPrice}</strong>
      </div>
      <button onClick={onApply} type="button">
        Continue with {selectedVisaType} <i className="bi bi-arrow-right" />
      </button>
      <small>
        <i className="bi bi-shield-check" /> Secure application · Expert support
      </small>
    </aside>
  );
}

VisaApplyCard.propTypes = {
  selectedVisaType: PropTypes.string.isRequired,
  visaPrice: PropTypes.string.isRequired,
  onApply: PropTypes.func.isRequired,
};