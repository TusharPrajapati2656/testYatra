export default function ReviewsSection({ hotel }) {
  const cats = hotel.reviewCategories || {};
  return (
    <section className="sb-hd-section" id="reviews">
      <h3>Verified Guest Ratings & Reviews</h3>
      <div className="sb-hd-rating-breakdown">
        {[
          ["Cleanliness", cats.cleanliness],
          ["Location", cats.location],
          ["Service Quality", cats.service],
          ["Value for Money", cats.valueForMoney],
        ].map(([label, score]) => (
          <div key={label} className="sb-hd-cat-score">
            <span>{label}</span>
            <b>{score || 5} / 5</b>
          </div>
        ))}
      </div>
      <div className="sb-hd-reviews-container">
        {hotel.reviews?.map((r) => (
          <div className="sb-hd-review" key={r.id}>
            <div className="sb-hd-review-top">
              <span>
                {r.author} <small>· {r.date}</small>
              </span>
              <em className="sb-hd-review-score">
                <i className="bi bi-star-fill" /> {r.rating} / 5
              </em>
            </div>
            <p>{r.comment}</p>
          </div>
        ))}
      </div>
    </section>
  );
}