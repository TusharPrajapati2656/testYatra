import { useState, useMemo } from "react";

const FALLBACK_GALLERY = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
];

export default function LazyHotelImage({ src, images, alt }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Compute final array of working online images
  const imageList = useMemo(() => {
    let list = [];
    if (Array.isArray(images) && images.length > 0) {
      list = [...images];
    } else if (src) {
      list = [src];
    }

    if (list.length < 2) {
      const extra = FALLBACK_GALLERY.filter((img) => !list.includes(img));
      list = [...list, ...extra.slice(0, 4 - list.length)];
    }
    return list;
  }, [src, images]);

  const currentImageSrc = error
    ? FALLBACK_GALLERY[0]
    : imageList[currentIndex] || FALLBACK_GALLERY[0];

  const handlePrev = (e) => {
    e.stopPropagation();
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleNext = (e) => {
    e.stopPropagation();
    if (currentIndex < imageList.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  return (
    <div
      className={`sb-lazy-img-wrapper ${loaded ? "is-loaded" : "is-loading"}`}
    >
      {!loaded && <div className="sb-lazy-img-shimmer" />}

      <div
        className="sb-carousel-slides-track"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {imageList.map((imgUrl, idx) => (
          <img
            key={imgUrl + idx}
            src={imgUrl}
            alt={alt ? `${alt} - image ${idx + 1}` : "Hotel photo"}
            loading={idx === 0 ? "eager" : "lazy"}
            onLoad={() => setLoaded(true)}
            onError={() => {
              setError(true);
              setLoaded(true);
            }}
            className="sb-carousel-slide-img"
          />
        ))}
      </div>

      {/* Render Chevrons when multiple images exist */}
      {imageList.length > 1 && (
        <>
          {/* Previous Chevron Button - disappears on first image (currentIndex 0) */}
          {currentIndex > 0 && (
            <button
              type="button"
              className="sb-carousel-btn sb-carousel-btn--prev"
              onClick={handlePrev}
              aria-label="Previous image"
            >
              <i className="bi bi-chevron-left" />
            </button>
          )}

          {/* Next Chevron Button - disappears on last image (currentIndex === imageList.length - 1) */}
          {currentIndex < imageList.length - 1 && (
            <button
              type="button"
              className="sb-carousel-btn sb-carousel-btn--next"
              onClick={handleNext}
              aria-label="Next image"
            >
              <i className="bi bi-chevron-right" />
            </button>
          )}

          {/* Carousel Slide Indicators */}
          <div className="sb-carousel-dots">
            {imageList.map((_, idx) => (
              <span
                key={idx}
                className={`sb-carousel-dot ${
                  idx === currentIndex ? "active" : ""
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
