import { buildGuestName } from "../helpers";

export default function GuestAmountRoom({
  primaryGuest,
  leadGuestName,
  customerName,
  occupancyLabel,
  additionalGuests = [],
  room,
  confirmationStatus,
  emergencyContact,
}) {
  const guestDisplay =
    (leadGuestName && leadGuestName !== "—" ? leadGuestName : null) ||
    buildGuestName(primaryGuest) ||
    "Mr Rahul Sharma";

  return (
    <section className="ht-details" aria-label="Guest and room details">
      <div className="ht-details__cell">
        <div className="ht-details__icon" aria-hidden="true">
          <i className="bi bi-person-badge-fill" />
        </div>
        <div className="ht-details__body">
          <span className="ht-details__label">Primary Guest</span>
          <strong className="ht-details__value">{guestDisplay}</strong>
          {customerName && customerName !== guestDisplay && (
            <span className="ht-details__sub">
              <i className="bi bi-briefcase" aria-hidden="true" /> Booked by {customerName}
            </span>
          )}
          {additionalGuests.length > 0 && (
            <span className="ht-details__sub">
              <i className="bi bi-people" aria-hidden="true" /> +{" "}
              {additionalGuests
                .map((g) =>
                  `${g.title || ""} ${g.first || ""} ${g.last || ""}`.trim(),
                )
                .join(", ")}
            </span>
          )}
        </div>
      </div>

      <div className="ht-details__cell">
        <div className="ht-details__icon ht-details__icon--room" aria-hidden="true">
          <i className="bi bi-door-open-fill" />
        </div>
        <div className="ht-details__body">
          <span className="ht-details__label">Room &amp; Meal</span>
          <strong className="ht-details__value">
            {room?.name || "Standard Room"}
          </strong>
          <span className="ht-details__chips">
            {room?.bedType && (
              <span className="ht-chip">
                <i className="bi bi-lamp" aria-hidden="true" /> {room.bedType}
              </span>
            )}
            {room?.mealType && (
              <span className="ht-chip">
                <i className="bi bi-cup-hot" aria-hidden="true" /> {room.mealType}
              </span>
            )}
            {room?.size && (
              <span className="ht-chip">
                <i className="bi bi-arrows-fullscreen" aria-hidden="true" /> {room.size}
              </span>
            )}
          </span>
        </div>
      </div>

      <div className="ht-details__cell">
        <div className="ht-details__icon ht-details__icon--guests" aria-hidden="true">
          <i className="bi bi-people-fill" />
        </div>
        <div className="ht-details__body">
          <span className="ht-details__label">
            Guests
            {(confirmationStatus || "Hotel Confirmed") && (
              <span className="ht-badge-inline">
                <i className="bi bi-patch-check-fill" aria-hidden="true" /> {confirmationStatus || "Confirmed"}
              </span>
            )}
          </span>
          <strong className="ht-details__value">{occupancyLabel}</strong>
          {emergencyContact && (
            <span className="ht-details__sub">
              <i className="bi bi-telephone-forward" aria-hidden="true" /> {emergencyContact}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
