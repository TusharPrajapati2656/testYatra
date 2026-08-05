import { CAB_INCLUSIONS, CAB_EXCLUSIONS } from "../constants";

export default function CabInclusionsSection({ distance }) {
  return (
    <section className="ct-policy-card">
      <h3 className="ct-card-title">
        <i className="bi bi-info-circle" aria-hidden="true" /> What's Included
      </h3>
      <ul className="ct-policy-list ct-inc">
        {CAB_INCLUSIONS.map((item, idx) => (
          <li key={idx}>
            <i className="bi bi-check2-circle" aria-hidden="true" /> {item.replace("distance limit", distance || "distance limit")}
          </li>
        ))}
      </ul>

      <h3 className="ct-card-title ct-exc-title">
        <i className="bi bi-x-circle" aria-hidden="true" /> Not Included
      </h3>
      <ul className="ct-policy-list ct-exc">
        {CAB_EXCLUSIONS.map((item, idx) => (
          <li key={idx}>
            <i className="bi bi-x-circle-fill" aria-hidden="true" /> {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
