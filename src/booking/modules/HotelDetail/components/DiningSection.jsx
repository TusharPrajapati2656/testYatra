export default function DiningSection({ hotel = {} }) {
  const diningList = hotel.dining || hotel.restaurants || hotel.cafes || [];
  if (diningList.length === 0) return null;

  return (
    <article className="sb-hd-block" id="dining">
      <div className="sb-hd-block-header">
        <h3>In-House Dining &amp; Cafes</h3>
      </div>
      <div className="sb-hd-dining-grid">
        {diningList.map((d, i) => (
          <div key={i} className="sb-hd-dining-card">
            {d.image ? (
              <img src={d.image} alt={d.name} className="sb-hd-dining-img" />
            ) : (
              <div className="sb-hd-dining-icon">
                <i className="bi bi-cup-hot-fill" />
              </div>
            )}
            <div className="sb-hd-dining-details">
              <h4>{d.name}</h4>
              <p>{d.cuisine}</p>
              {d.timing && (
                <span className="sb-hd-dining-time">
                  <i className="bi bi-clock" /> {d.timing}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
