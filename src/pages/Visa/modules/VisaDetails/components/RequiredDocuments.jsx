import { requiredDocumentsList } from "../data/visaData";

export default function RequiredDocuments() {
  return (
    <section id="documents" className="vd-section">
      <h2>
        <i className="bi bi-file-earmark-text" /> Required documents
      </h2>
      <ul className="vd-documents">
        {requiredDocumentsList.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}