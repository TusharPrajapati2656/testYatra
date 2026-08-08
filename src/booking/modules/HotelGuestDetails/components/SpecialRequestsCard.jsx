import { useState } from "react";
import { SPECIAL_REQUEST_MAX } from "../constants";
import "../styles/guest-form.css";

export default function SpecialRequestsCard({ value, onChange }) {
  const [isSaved, setIsSaved] = useState(false);

  const handleTextChange = (e) => {
    setIsSaved(false);
    onChange(e.target.value);
  };

  const handleSave = () => {
    if (value.trim()) {
      setIsSaved(true);
    }
  };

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
        onChange={handleTextChange}
        placeholder="e.g. High floor, early check-in, extra pillows, anniversary decoration..."
        maxLength={SPECIAL_REQUEST_MAX}
      />
      <div className="hgd-special-request-footer">
        <span className="hgd-char-count">
          {value.length}/{SPECIAL_REQUEST_MAX}
        </span>
        <div className="hgd-special-request-actions">
          {isSaved && (
            <span className="hgd-saved-badge">
              <i className="bi bi-check-circle-fill" /> Saved
            </span>
          )}
          <button
            type="button"
            className={`hgd-btn-save-request ${isSaved ? "is-saved" : ""}`}
            onClick={handleSave}
            disabled={!value.trim()}
          >
            <i className={`bi ${isSaved ? "bi-check2" : "bi-bookmark-check-fill"}`} />
            <span>{isSaved ? "Saved" : "Save Request"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}