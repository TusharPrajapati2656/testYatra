export default function RulesSection({ hotel }) {
  return (
    <>
      <div className="sb-hd-section">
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
    </>
  );
}
