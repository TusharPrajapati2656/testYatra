import { IMPORTANT_INFO } from "../constants";

const BLOCK_ICONS = {
  "ID Proof": "bi-person-vcard",
  "Guest Profile": "bi-people",
  Pets: "bi-heart",
};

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
            <strong>
              <i
                className={`bi ${BLOCK_ICONS[block.title] || "bi-info-circle"}`}
                aria-hidden="true"
              />
              {block.title}
            </strong>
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
