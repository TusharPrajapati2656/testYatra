import { money } from "../../../shared/bookingData";
import { FALLBACK_IMAGES } from "../constants";

export default function SimilarSection({ hotel, similar, onNavigate }) {
  return (
    <section className="sb-hd-section" id="similar">
      <h3>Similar Stays in {hotel.city}</h3>
      <div className="sb-hd-similar-grid">
        {similar.map((sim, idx) => {
          const cardImg =
            sim.imageUrl ||
            sim.image ||
            sim.images?.[0] ||
            FALLBACK_IMAGES[(idx + 1) % FALLBACK_IMAGES.length];

          return (
            <div
              key={sim.id}
              className="sb-hd-similar-card"
              onClick={() => onNavigate(sim)}
              role="button"
              tabIndex={0}
            >
              <div
                className="sb-hd-similar-img"
                style={{
                  backgroundImage: `url(${cardImg})`,
                }}
              />
              <div className="sb-hd-similar-body">
                <h4>{sim.name}</h4>
                <p>
                  <i className="bi bi-geo-alt" /> {sim.location || sim.address}
                </p>
                <div className="sb-hd-similar-footer">
                  <b>
                    {money(sim.price || 0)} <small>/ night</small>
                  </b>
                  <span className="sb-hd-link">View Details</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}