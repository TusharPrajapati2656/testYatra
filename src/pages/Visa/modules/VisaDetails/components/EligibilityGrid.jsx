export default function EligibilityGrid() {
  return (
    <section className="vd-section">
      <h2>
        <i className="bi bi-person-check" /> Eligibility
      </h2>
      <div className="vd-check-grid">
        <p>
          <i className="bi bi-check2" /> Valid passport from your country of residence
        </p>
        <p>
          <i className="bi bi-check2" /> Proof of enough funds for your stay
        </p>
        <p>
          <i className="bi bi-check2" /> Intent to return after your trip
        </p>
        <p>
          <i className="bi bi-check2" /> Clear travel itinerary
        </p>
      </div>
    </section>
  );
}