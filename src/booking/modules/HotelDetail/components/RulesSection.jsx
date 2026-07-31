export default function RulesSection({ hotel }) {
  return (
    <section className="sb-hd-section" id="rules">
      <div className="sb-hd-block">
        <h3>Property Rules & Stay Policies</h3>
        <ul className="sb-hd-policy-list">
          {hotel.policies?.map((policy, i) => (
            <li key={i}>
              <i className="bi bi-info-circle-fill" /> {policy}
            </li>
          ))}
        </ul>
      </div>
      <div className="sb-hd-block">
        <h3>Photos Uploaded by Recent Guests</h3>
        <div className="sb-hd-guest-photos">
          {hotel.guestPhotos?.map((url, i) => (
            <img
              key={i}
              src={url}
              alt={`Guest photo ${i + 1}`}
              className="sb-hd-guest-img"
            />
          ))}
        </div>
      </div>
    </section>
  );
}