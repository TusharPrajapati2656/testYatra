const CLASSES = ["Economy", "Premium Economy", "Business", "First Class"];

export default function CabinClass({ cabinClass, setCabinClass }) {
  return (
    <div className="fsb-class-section">
      <div className="fsb-tr-label fsb-class-title">Cabin Class</div>

      <div className="fsb-class-grid">
        {CLASSES.map((cls) => (
          <button
            key={cls}
            type="button"
            className={`fsb-class-btn ${
              cabinClass === cls ? "fsb-class-active" : ""
            }`}
            onClick={() => setCabinClass(cls)}
          >
            {cls}
          </button>
        ))}
      </div>
    </div>
  );
}
