import { CAB_IMPORTANT_INFO } from "../constants";

export default function ImportantInfoSection() {
  return (
    <section className="ct-info">
      <div className="ct-info__head">
        <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
        Driver &amp; Ride Guidelines
      </div>
      <div className="ct-info__body">
        {CAB_IMPORTANT_INFO.map((block) => (
          <div key={block.title} className="ct-info__block">
            <strong>{block.title}</strong>
            <ul>
              {block.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}