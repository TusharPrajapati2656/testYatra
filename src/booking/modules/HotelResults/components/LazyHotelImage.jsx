import { useState } from "react";

const FALLBACK_SRC =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80";

/**
 * Lazy image with shimmer placeholder and fallback on error.
 */
export default function LazyHotelImage({ src, alt }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div
      className={`sb-lazy-img-wrapper ${loaded ? "is-loaded" : "is-loading"}`}
    >
      {!loaded && <div className="sb-lazy-img-shimmer" />}
      <img
        src={error ? FALLBACK_SRC : src || FALLBACK_SRC}
        alt={alt || "Hotel"}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setError(true);
          setLoaded(true);
        }}
        className="sb-lazy-img"
      />
    </div>
  );
}
