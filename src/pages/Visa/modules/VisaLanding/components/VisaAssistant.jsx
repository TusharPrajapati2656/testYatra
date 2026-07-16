import OutlineButton from "./OutlineButton";
import "./VisaAssistant.css";

/**
 * Call-to-action banner prompting the user to use the visa assistant
 * (currently just focuses the search input).
 *
 * @param {object} props
 * @param {() => void} props.onFocusSearch - Focuses the destination search input.
 */
export default function VisaAssistant({ onFocusSearch }) {
  return (
    <section className="vl-container">
      <div className="vl-assistant">
        <span className="vl-assistant-icon">
          <i className="bi bi-passport" />
        </span>
        <div>
          <h2>Not sure which visa you need?</h2>
          <p>Answer a few questions and we’ll help you find the right visa.</p>
        </div>
        <OutlineButton onClick={onFocusSearch}>
          Visa assistant <i className="bi bi-arrow-right" />
        </OutlineButton>
      </div>
    </section>
  );
}
