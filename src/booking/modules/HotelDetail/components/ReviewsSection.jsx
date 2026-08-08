import { useState } from "react";
import HotelGalleryModal from "./HotelGalleryModal";

export default function ReviewsSection({ hotel = {} }) {
  const cats = hotel.reviewCategories || {};
  const guestPhotos =
    hotel.guestPhotos?.length > 0
      ? hotel.guestPhotos
      : hotel.images?.slice(0, 4) || [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  const handleOpenPhotoModal = (index) => {
    setSelectedPhotoIndex(index);
    setIsModalOpen(true);
  };

  return (
    <>
      <section className="sb-hd-section" id="reviews">
        <h3>Verified Guest Ratings &amp; Reviews</h3>

        {/* Photos Uploaded by Recent Guests Div */}
        {guestPhotos.length > 0 && (
          <div
            className="sb-hd-guest-photos-block"
            onClick={() => handleOpenPhotoModal(0)}
            role="button"
            tabIndex={0}
            aria-label="Open customer uploaded photos gallery"
          >
            <h4 className="sb-hd-guest-photos-title">
              <i className="bi bi-camera-fill" /> Photos Uploaded by Recent Guests
              <span className="sb-hd-guest-photos-count">({guestPhotos.length})</span>
            </h4>
            <div className="sb-hd-guest-photos">
              {guestPhotos.map((url, i) => (
                <div
                  key={i}
                  className="sb-hd-guest-img-wrap"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenPhotoModal(i);
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`View customer uploaded photo ${i + 1}`}
                >
                  <img
                    src={url}
                    alt={`Customer photo ${i + 1}`}
                    className="sb-hd-guest-img"
                    loading="lazy"
                  />
                  <div className="sb-hd-guest-img-overlay">
                    <i className="bi bi-arrows-angle-expand" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rating Breakdown */}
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

        {/* Guest Reviews List */}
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

      {/* Guest Photos Lightbox Modal targeting Customer Uploaded Category */}
      <HotelGalleryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        hotel={hotel}
        images={guestPhotos}
        initialIndex={selectedPhotoIndex}
        initialCategory="Customer Uploaded"
      />
    </>
  );
}
