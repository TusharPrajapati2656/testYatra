import { IMPORTANT_INFO } from "../constants";

export default function ImportantInfoSection() {
  return (
    <section className="ht-info">
      <div className="ht-info__head">
        <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
        Important information
      </div>
      <div className="ht-info__body">
        {IMPORTANT_INFO.map((block) => (
          <div key={block.title} className="ht-info__block">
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