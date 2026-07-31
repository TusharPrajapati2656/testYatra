import { SPECIAL_REQUEST_MAX } from "../constants";
import "../styles/guest-form.css";

export default function SpecialRequestsCard({ value, onChange }) {
  return (
    <section className="hgd-card hgd-special-request">
      <div className="hgd-card-head">
        <div className="hgd-card-head-icon hgd-icon-purple">
          <i className="bi bi-chat-left-text-fill" />
        </div>
        <div>
          <h2>Special Requests</h2>
          <p>Optional — we will try our best to accommodate</p>
        </div>
      </div>
      <textarea
        className="hgd-textarea"
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. High floor, early check-in, extra pillows, anniversary decoration..."
        maxLength={SPECIAL_REQUEST_MAX}
      />
      <div className="hgd-char-count">
        {value.length}/{SPECIAL_REQUEST_MAX}
      </div>
    </section>
  );
}