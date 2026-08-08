import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import "./HotelGalleryModal.css";

export const GALLERY_CATEGORIES = [
  "All",
  "Customer Uploaded",
  "Exterior",
  "Rooms",
  "Interior",
  "Dining",
  "Pool",
  "Bathroom",
  "Amenities",
];

const MASTER_PHOTO_LIBRARY = [
  {
    url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80",
    category: "Exterior",
    title: "Grand Facade & Gardens",
  },
  {
    url: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1600&q=80",
    category: "Rooms",
    title: "Deluxe King Bedroom",
  },
  {
    url: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1600&q=80",
    category: "Rooms",
    title: "Executive Suite Living",
  },
  {
    url: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1600&q=80",
    category: "Interior",
    title: "Marble Foyer & Reception",
  },
  {
    url: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1600&q=80",
    category: "Dining",
    title: "Fine Dining Restaurant",
  },
  {
    url: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1600&q=80",
    category: "Pool",
    title: "Infinity Pool & Sun Deck",
  },
  {
    url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1600&q=80",
    category: "Bathroom",
    title: "En-suite Marble Bathroom",
  },
  {
    url: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1600&q=80",
    category: "Amenities",
    title: "Luxury Spa & Wellness",
  },
  {
    url: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1600&q=80",
    category: "Exterior",
    title: "Resort Entrance Night View",
  },
  {
    url: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1600&q=80",
    category: "Rooms",
    title: "Premium Ocean View Balcony",
  },
  {
    url: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80",
    category: "Dining",
    title: "Buffet Breakfast Spread",
  },
  {
    url: "https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1600&q=80",
    category: "Bathroom",
    title: "Rain Shower & Vanity",
  },
  {
    url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80",
    category: "Amenities",
    title: "State of the Art Fitness Gym",
  },
  {
    url: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1600&q=80",
    category: "Pool",
    title: "Outdoor Swimming Pool",
  },
];

export default function HotelGalleryModal({
  isOpen,
  onClose,
  hotel,
  images = [],
  initialIndex = 0,
  initialCategory = "All",
}) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Combine passed hotel images with structured master library
  const allCategorizedImages = useMemo(() => {
    const defaultCategories = [
      "Customer Uploaded",
      "Exterior",
      "Rooms",
      "Interior",
      "Dining",
      "Pool",
      "Bathroom",
      "Amenities",
    ];

    const isGuestOnly = initialCategory === "Customer Uploaded";

    const hotelPhotos = (images.length > 0 ? images : []).map((imgUrl, idx) => {
      const cat = isGuestOnly
        ? "Customer Uploaded"
        : typeof imgUrl === "object" && imgUrl.category
          ? imgUrl.category
          : defaultCategories[idx % defaultCategories.length];

      return {
        url: typeof imgUrl === "string" ? imgUrl : imgUrl.url || imgUrl.src,
        category: cat,
        title:
          typeof imgUrl === "object" && imgUrl.title
            ? imgUrl.title
            : isGuestOnly
              ? `Customer Uploaded Photo ${idx + 1}`
              : `${hotel?.name || "Hotel"} Photo ${idx + 1}`,
      };
    });

    // Merge with master library avoiding duplicate URLs
    const existingUrls = new Set(hotelPhotos.map((p) => p.url));
    const merged = [...hotelPhotos];

    MASTER_PHOTO_LIBRARY.forEach((item) => {
      if (!existingUrls.has(item.url)) {
        merged.push(item);
      }
    });

    return merged;
  }, [images, hotel?.name, initialCategory]);

  // Filter images by active category tab
  const filteredImages = useMemo(() => {
    if (activeCategory === "All") return allCategorizedImages;
    return allCategorizedImages.filter(
      (img) => img.category.toLowerCase() === activeCategory.toLowerCase(),
    );
  }, [activeCategory, allCategorizedImages]);

  // Calculate category count map
  const categoryCounts = useMemo(() => {
    const counts = { All: allCategorizedImages.length };
    GALLERY_CATEGORIES.slice(1).forEach((cat) => {
      counts[cat] = allCategorizedImages.filter(
        (img) => img.category.toLowerCase() === cat.toLowerCase(),
      ).length;
    });
    return counts;
  }, [allCategorizedImages]);

  // Set initial image and category when modal opens
  useEffect(() => {
    if (isOpen) {
      const targetCat = initialCategory || "All";
      setActiveCategory(targetCat);

      const targetList =
        targetCat === "All"
          ? allCategorizedImages
          : allCategorizedImages.filter(
              (img) =>
                img.category.toLowerCase() === targetCat.toLowerCase(),
            );

      const validIndex =
        initialIndex >= 0 && initialIndex < targetList.length ? initialIndex : 0;
      setActiveIndex(validIndex);
      setIsLoading(true);
    }
  }, [isOpen, initialIndex, initialCategory, allCategorizedImages]);

  // Background Scroll Lock
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  // Navigation handlers
  const handlePrev = useCallback(() => {
    setIsLoading(true);
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : filteredImages.length - 1));
  }, [filteredImages.length]);

  const handleNext = useCallback(() => {
    setIsLoading(true);
    setActiveIndex((prev) => (prev < filteredImages.length - 1 ? prev + 1 : 0));
  }, [filteredImages.length]);

  // Keyboard navigation & Esc key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, handlePrev, handleNext]);

  // Touch Swipe Support
  const touchStartXRef = useRef(null);

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const deltaX = touchEndX - touchStartXRef.current;
    if (deltaX > 50) {
      handlePrev();
    } else if (deltaX < -50) {
      handleNext();
    }
    touchStartXRef.current = null;
  };

  // Thumbnail Auto-scroll active into view
  const thumbRefs = useRef([]);
  useEffect(() => {
    if (thumbRefs.current[activeIndex]) {
      thumbRefs.current[activeIndex].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [activeIndex]);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    setActiveIndex(0);
    setIsLoading(true);
  };

  if (!isOpen) return null;

  const currentImage = filteredImages[activeIndex] || filteredImages[0];

  return (
    <div
      className="mmt-lightbox-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Hotel Image Lightbox Gallery"
    >
      {/* Top Header Bar */}
      <header className="mmt-lightbox-header">
        <div className="mmt-header-info">
          <h2 className="mmt-hotel-title">{hotel?.name || "Hotel Gallery"}</h2>
          {hotel?.location && (
            <span className="mmt-hotel-sub">
              <i className="bi bi-geo-alt-fill" /> {hotel.location}
            </span>
          )}
        </div>

        <div className="mmt-header-actions">
          <span className="mmt-counter-badge">
            <i className="bi bi-images" /> {activeIndex + 1} of {filteredImages.length}
          </span>
          <button
            type="button"
            className="mmt-close-btn"
            onClick={onClose}
            aria-label="Close Lightbox Modal"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>
      </header>

      {/* Category Tabs Bar */}
      <nav className="mmt-lightbox-tabs-bar" aria-label="Photo Categories">
        {GALLERY_CATEGORIES.map((cat) => {
          const count = categoryCounts[cat] || 0;
          if (count === 0 && cat !== "All") return null;
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              className={`mmt-tab-btn ${isActive ? "active" : ""}`}
              onClick={() => handleCategoryChange(cat)}
            >
              {cat} <span className="mmt-tab-count">({count})</span>
            </button>
          );
        })}
      </nav>

      {/* Main Lightbox Stage */}
      <div
        className="mmt-lightbox-stage"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Navigation Previous Button */}
        {filteredImages.length > 1 && (
          <button
            type="button"
            className="mmt-nav-btn mmt-nav-btn--prev"
            onClick={handlePrev}
            aria-label="Previous Image"
          >
            <i className="bi bi-chevron-left" />
          </button>
        )}

        {/* Loading Spinner */}
        {isLoading && (
          <div className="mmt-stage-spinner">
            <i className="bi bi-arrow-repeat sb-spin" />
          </div>
        )}

        {/* Main Stage Image */}
        {currentImage && (
          <img
            key={currentImage.url}
            src={currentImage.url}
            alt={currentImage.title || "Hotel photo"}
            className={`mmt-stage-img ${isLoading ? "loading" : "loaded"}`}
            onLoad={() => setIsLoading(false)}
            onError={() => setIsLoading(false)}
          />
        )}

        {/* Navigation Next Button */}
        {filteredImages.length > 1 && (
          <button
            type="button"
            className="mmt-nav-btn mmt-nav-btn--next"
            onClick={handleNext}
            aria-label="Next Image"
          >
            <i className="bi bi-chevron-right" />
          </button>
        )}

        {/* Image Info / Badge Overlay */}
        {currentImage && (
          <div className="mmt-image-info-badge">
            <span className="mmt-img-cat-pill">{currentImage.category}</span>
            <span className="mmt-img-title-text">{currentImage.title}</span>
          </div>
        )}
      </div>

      {/* Bottom Thumbnails Strip */}
      {filteredImages.length > 0 && (
        <div className="mmt-lightbox-thumbs-bar">
          {filteredImages.map((img, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`${img.url}-${idx}`}
                ref={(el) => (thumbRefs.current[idx] = el)}
                type="button"
                className={`mmt-thumb-item ${isActive ? "active" : ""}`}
                onClick={() => {
                  setIsLoading(true);
                  setActiveIndex(idx);
                }}
                aria-label={`Select photo ${idx + 1}`}
              >
                <img
                  src={img.url}
                  alt={img.title || `Thumbnail ${idx + 1}`}
                  className="mmt-thumb-img"
                  loading="lazy"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
