import { useState } from "react";
import HotelGalleryModal from "./HotelGalleryModal";

export default function HotelGallery({
  images = [],
  activeImage = 0,
  onSelect,
  hotel,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalInitialIndex, setModalInitialIndex] = useState(0);

  const main = images[activeImage] || images[0];

  const handleOpenModal = (index) => {
    setModalInitialIndex(index);
    setIsModalOpen(true);
  };

  return (
    <>
      <section className="sb-hd-gallery" aria-label="Hotel Image Gallery">
        <div
          className="sb-hd-gallery-main"
          style={{ backgroundImage: `url(${main})` }}
          onClick={() => handleOpenModal(activeImage)}
          role="button"
          tabIndex={0}
          aria-label="Open full-screen photo gallery"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              handleOpenModal(activeImage);
            }
          }}
        >
          <button
            type="button"
            className="sb-hd-gallery-overlay-btn"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenModal(activeImage);
            }}
          >
            <i className="bi bi-grid-3x3-gap-fill" /> View All Photos (
            {images.length || 12}+)
          </button>
        </div>

        <div className="sb-hd-gallery-thumbs">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              className={`sb-hd-thumb ${
                i === activeImage ? "sb-hd-thumb-active" : ""
              }`}
              style={{ backgroundImage: `url(${img})` }}
              onClick={() => {
                onSelect?.(i);
                handleOpenModal(i);
              }}
              aria-label={`Photo ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* YatraB2B Lightbox Gallery Modal */}
      <HotelGalleryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        hotel={hotel}
        images={images}
        initialIndex={modalInitialIndex}
      />
    </>
  );
}
