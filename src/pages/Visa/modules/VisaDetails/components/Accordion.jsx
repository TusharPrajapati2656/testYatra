import PropTypes from "prop-types";

export default function Accordion({ question, open, onClick }) {
  return (
    <div className={`vd-faq ${open ? "is-open" : ""}`}>
      <button onClick={onClick} aria-expanded={open} type="button">
        {question}
        <i className={`bi bi-chevron-${open ? "up" : "down"}`} />
      </button>
      <div className="vd-faq-answer">
        <p>
          Requirements can vary based on your travel history and application.
          Our visa specialists will guide you through the current documentation
          and next steps.
        </p>
      </div>
    </div>
  );
}

Accordion.propTypes = {
  question: PropTypes.string.isRequired,
  open: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
};