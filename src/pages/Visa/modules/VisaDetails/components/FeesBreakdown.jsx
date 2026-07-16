import PropTypes from "prop-types";
import { calculateEstimatedTotal } from "../utils/priceHelper";

export default function FeesBreakdown({ visaPrice }) {
  return (
    <section id="fees" className="vd-section">
      <h2>
        <i className="bi bi-receipt" /> Fees breakdown
      </h2>
      <div className="vd-fees">
        <div>
          <span>Government visa fee</span>
          <strong>{visaPrice}</strong>
        </div>
        <div>
          <span>Service & document review</span>
          <strong>₹999</strong>
        </div>
        <div>
          <span>Taxes</span>
          <strong>₹180</strong>
        </div>
        <div className="vd-fee-total">
          <span>Estimated total</span>
          <strong>{calculateEstimatedTotal(visaPrice)}</strong>
        </div>
      </div>
    </section>
  );
}

FeesBreakdown.propTypes = {
  visaPrice: PropTypes.string.isRequired,
};