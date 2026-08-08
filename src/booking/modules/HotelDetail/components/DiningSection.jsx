export default function DiningSection({ hotel }) {
  if (!hotel?.dining || hotel.dining.length === 0) return null;

  return (
    <article className="sb-hd-block" id="dining">
      <div className="sb-hd-block-header">
        <h3>In-House Dining & Cafes</h3>
      </div>
      <div className="sb-hd-dining-grid">
        {hotel.dining.map((d, i) => (
          <div key={i} className="sb-hd-dining-card">
            <div className="sb-hd-dining-icon">
              <i className="bi bi-cup-hot-fill" />
            </div>
            <div className="sb-hd-dining-details">
              <h4>{d.name}</h4>
              <p>{d.cuisine}</p>
              <span className="sb-hd-dining-time">
                <i className="bi bi-clock" /> {d.timing}
              </span>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
