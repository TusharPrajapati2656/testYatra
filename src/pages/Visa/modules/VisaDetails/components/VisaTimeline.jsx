import { visaProcessSteps } from "../data/visaData";

export default function VisaTimeline() {
  return (
    <section id="process" className="vd-section">
      <h2>
        <i className="bi bi-diagram-3" /> Visa process timeline
      </h2>
      <div className="vd-timeline">
        {visaProcessSteps.map((item, index) => (
          <div key={item} className="vd-step">
            <span>{index + 1}</span>
            <strong>{item}</strong>
            {index < visaProcessSteps.length - 1 && (
              <i className="bi bi-arrow-right" />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}