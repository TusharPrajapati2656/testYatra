export default function DetailModal({ title, items, onClose }) {
  if (!items?.length) return null;

  return (
    <div className="sb-hd-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="sb-hd-modal-content"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <header className="sb-hd-modal-header">
          <h3>{title}</h3>
          <button
            type="button"
            className="sb-hd-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <i className="bi bi-x-lg" />
          </button>
        </header>
        <div className="sb-hd-modal-body">
          <ul className="sb-hd-modal-list">
            {items.map((item, i) => (
              <li key={i} className="sb-hd-modal-item">
                {item?.image && (
                  <img
                    src={item.image}
                    alt={item.title || item.name || "Preview"}
                    className="sb-hd-modal-img"
                  />
                )}
                <div className="sb-hd-modal-info">
                  <h4>{item?.title || item?.name || "Highlight"}</h4>
                  {item?.description && <p>{item.description}</p>}
                  {item?.distance && (
                    <span className="sb-hd-dist">{item.distance} away</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}