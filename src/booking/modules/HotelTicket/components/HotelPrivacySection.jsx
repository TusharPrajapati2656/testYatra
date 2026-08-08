import React from "react";

export default function HotelPrivacySection({ hotel }) {
  const policies = hotel?.policies || [];

  return (
    <section className="ht-privacy-policy-section">
      <div className="ht-privacy-policy__head">
        <i className="bi bi-shield-check" aria-hidden="true" />
        <span>Hotel Privacy &amp; Property Policies</span>
      </div>

      <div className="ht-privacy-policy__body">
        <div className="ht-privacy-grid">
          {/* Block 1: Guest ID & Verification */}
          <div className="ht-privacy-block">
            <div className="ht-privacy-block__title">
              <i className="bi bi-person-vcard-fill" />
              <strong>Guest ID &amp; Verification</strong>
            </div>
            <ul>
              <li>Govt. approved photo ID (Passport, Aadhaar, DL, Voter ID) required at check-in.</li>
              <li>PAN Card is NOT accepted as proof of identity per Govt norms.</li>
              {hotel?.allowLocalIds === false && (
                <li className="text-warning">Local city IDs are not accepted at this property.</li>
              )}
            </ul>
          </div>

          {/* Block 2: Security & Data Privacy */}
          <div className="ht-privacy-block">
            <div className="ht-privacy-block__title">
              <i className="bi bi-shield-lock-fill" />
              <strong>Security &amp; Data Privacy</strong>
            </div>
            <ul>
              <li>24/7 CCTV surveillance active in all common areas for guest safety.</li>
              <li>Guest data stored in encrypted systems per hospitality privacy standards.</li>
              <li>Electronic keycard access for guest rooms and elevators.</li>
            </ul>
          </div>

          {/* Block 3: Visitor Policy */}
          <div className="ht-privacy-block">
            <div className="ht-privacy-block__title">
              <i className="bi bi-people-fill" />
              <strong>Visitor Guidelines</strong>
            </div>
            <ul>
              <li>Visitors allowed in lobby/restaurant areas until 10:00 PM.</li>
              <li>Visitors not allowed in guest rooms after 10:00 PM without front desk ID registration.</li>
            </ul>
          </div>

          {/* Block 4: House Rules */}
          <div className="ht-privacy-block">
            <div className="ht-privacy-block__title">
              <i className="bi bi-slash-circle-fill" />
              <strong>House &amp; Stay Rules</strong>
            </div>
            <ul>
              <li>Non-smoking property inside rooms; designated outdoor smoking areas provided.</li>
              <li>Children up to 5 years stay free sharing existing bedding.</li>
              {policies.length > 0 && policies.slice(0, 2).map((p, idx) => (
                <li key={idx}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
