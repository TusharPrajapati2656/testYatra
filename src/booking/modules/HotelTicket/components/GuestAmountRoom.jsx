export default function GuestAmountRoom({
  primaryGuest,
  occupancyLabel,
  additionalGuests,
  room,
}) {
  return (
    <section className="ht-grid">
      <div className="ht-panel">
        <h3>
          <i className="bi bi-person-badge" aria-hidden="true" />Primary Guest
        </h3>
        <p className="ht-panel__lead">
          {primaryGuest.title} {primaryGuest.first} {primaryGuest.last}
        </p>
        <p className="ht-panel__sub">{occupancyLabel}</p>
        {additionalGuests.length > 0 && (
          <p className="ht-panel__extra">
            +{" "}
            {additionalGuests
              .map((g) => `${g.title} ${g.first} ${g.last}`)
              .join(", ")}
          </p>
        )}
      </div>

      <div className="ht-panel ht-panel--room">
        <h3>
          <i className="bi bi-door-open" aria-hidden="true" /> Room
        </h3>
        <p className="ht-panel__lead">{room.name || "Standard Room"}</p>
        <div className="ht-room-specs">
          {room.bedType && (
            <span>
              <i className="bi bi-lamp" aria-hidden="true" /> {room.bedType}
            </span>
          )}
          {room.mealType && (
            <span>
              <i className="bi bi-cup-hot" aria-hidden="true" /> {room.mealType}
            </span>
          )}
          {room.size && (
            <span>
              <i className="bi bi-arrows-fullscreen" aria-hidden="true" />{" "}
              {room.size}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
