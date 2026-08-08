export default function TermsSection({ terms = [] }) {
  if (!terms.length) return null;

  return (
    <section className="ht-terms" aria-label="Terms and conditions">
      <div className="ht-section-title">
        <span className="ht-ico">
          <i className="bi bi-list-check" aria-hidden="true" />
        </span>
        Terms &amp; conditions
      </div>
      <ol>
        {terms.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ol>
    </section>
  );
}
