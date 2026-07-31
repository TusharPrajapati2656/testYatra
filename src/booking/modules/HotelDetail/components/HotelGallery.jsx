export default function HotelGallery({ images, activeImage, onSelect }) {
  const main = images[activeImage] || images[0];

  return (
    <section className="sb-hd-gallery" aria-label="Hotel Image Gallery">
      <div
        className="sb-hd-gallery-main"
        style={{ backgroundImage: `url(${main})` }}
      />
      <div className="sb-hd-gallery-thumbs">
        {images.map((img, i) => (
          <button
            key={i}
            type="button"
            className={`sb-hd-thumb ${i === activeImage ? "sb-hd-thumb-active" : ""}`}
            style={{ backgroundImage: `url(${img})` }}
            onClick={() => onSelect(i)}
            aria-label={`Photo ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}