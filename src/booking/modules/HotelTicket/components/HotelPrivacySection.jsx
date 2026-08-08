export default function HotelPrivacySection({ hotel }) {
  const policies = hotel?.policies || [];

  const blocks = [
    {
      icon: "bi-person-vcard-fill",
      title: "Guest ID & Verification",
      items: [
        "Govt. photo ID (Passport, Aadhaar, DL, Voter ID) required at check-in.",
        "PAN Card is NOT accepted as proof of identity.",
        hotel?.allowLocalIds === false
          ? "Local city IDs are not accepted at this property."
          : null,
      ].filter(Boolean),
    },
    {
      icon: "bi-shield-lock-fill",
      title: "Security & Privacy",
      items: [
        "24/7 CCTV in common areas.",
        "Guest data stored per hospitality privacy standards.",
        "Electronic keycard access for rooms and elevators.",
      ],
    },
    {
      icon: "bi-people-fill",
      title: "Visitor Guidelines",
      items: [
        "Visitors allowed in lobby/restaurant until 10:00 PM.",
        "Room visitors after 10:00 PM require front-desk ID registration.",
      ],
    },
    {
      icon: "bi-house-check-fill",
      title: "House & Stay Rules",
      items: [
        "Non-smoking inside rooms; outdoor smoking areas available.",
        "Children up to 5 years stay free sharing existing bedding.",
        ...policies.slice(0, 2),
      ],
    },
  ];

  return (
    <section className="ht-privacy">
      <div className="ht-privacy__head">
        <span className="ht-ico">
          <i className="bi bi-shield-check" aria-hidden="true" />
        </span>
        Hotel policies
      </div>
      <div className="ht-privacy__grid">
        {blocks.map((b) => (
          <div key={b.title} className="ht-privacy__block">
            <div className="ht-privacy__title">
              <span className="ht-privacy__icon">
                <i className={`bi ${b.icon}`} aria-hidden="true" />
              </span>
              <strong>{b.title}</strong>
            </div>
            <ul>
              {b.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
