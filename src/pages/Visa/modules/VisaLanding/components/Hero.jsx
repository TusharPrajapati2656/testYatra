import "./Hero.css";

/**
 * Page hero: headline, supporting copy, and decorative travel illustration.
 * Purely presentational — no props needed.
 */
export default function Hero() {
  return (
    <section className="vl-hero">
      <div className="vl-container vl-hero-inner">
        <div className="vl-hero-copy">
          <span className="vl-overline">Visa made simple</span>
          <h1>Search Visa</h1>
          <p>
            Find visa requirements, fees, and apply easily for your dream
            destination.
          </p>
        </div>
        <div className="vl-hero-art" aria-hidden="true">
          <span className="vl-plane">✈</span>
          <span className="vl-route" />
          <span className="vl-landmarks">🗽&nbsp; 🗼&nbsp; 🏰</span>
        </div>
      </div>
    </section>
  );
}
