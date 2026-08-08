import React, { useState, useMemo } from "react";

export default function PrivacyPoliciesSection({ hotel = {} }) {
  const [activeCategory, setActiveCategory] = useState("all");

  const categories = [
    { id: "all", label: "All Guidelines", icon: "bi-grid-fill" },
    { id: "guest_id", label: "Guest ID & Verification", icon: "bi-person-vcard" },
    { id: "security", label: "Security & CCTV", icon: "bi-shield-lock" },
    { id: "data_privacy", label: "Data Handling", icon: "bi-lock" },
    { id: "visitor", label: "Visitor Policy", icon: "bi-people" },
    { id: "child_pet", label: "Child & Pet Policy", icon: "bi-heart" },
    { id: "smoking_alcohol", label: "Smoking & Alcohol", icon: "bi-slash-circle" },
    { id: "accessibility", label: "Accessibility", icon: "bi-universal-access" },
  ];

  // Derive policy groups from API/props data with sensible fallbacks
  const policyGroups = useMemo(() => {
    const customPolicies = hotel.privacyPolicies || {};

    return [
      {
        id: "guest_id",
        title: "Guest Identification Requirements",
        icon: "bi-person-vcard-fill",
        badge: "Mandatory Govt Norms",
        color: "#2563eb",
        items: customPolicies.guestId || [
          {
            type: "accepted",
            text: "Passport, Aadhaar Card, Driving License, and Voter ID are accepted as valid proof of identity.",
          },
          {
            type: "warning",
            text: "PAN Card is NOT accepted as valid identity proof per government regulations.",
          },
          {
            type: "info",
            text: "All guests (including primary and accompanying guests) must present valid physical photo ID at check-in.",
          },
          {
            type: "info",
            text: hotel.allowLocalIds === false
              ? "Local IDs are strictly not accepted for check-in at this property."
              : "Guests residing in the same city are permitted with valid govt photo ID proof.",
          },
        ],
      },
      {
        id: "security",
        title: "CCTV & Property Security",
        icon: "bi-shield-lock-fill",
        badge: "24/7 Security",
        color: "#059669",
        items: customPolicies.security || [
          {
            type: "info",
            text: "24/7 CCTV surveillance is active across all common areas, hallways, elevators, and main entry points for guest safety.",
          },
          {
            type: "info",
            text: "CCTV footage is maintained under strict confidentiality and used solely for security compliance.",
          },
          {
            type: "info",
            text: "Encrypted electronic keycards are required for room access and elevator floors.",
          },
          {
            type: "info",
            text: "In-room digital safes are provided for securing cash, jewelry, and personal valuables.",
          },
        ],
      },
      {
        id: "data_privacy",
        title: "Data Protection & Guest Confidentiality",
        icon: "bi-file-earmark-lock-fill",
        badge: "Data Protected",
        color: "#7c3aed",
        items: customPolicies.dataPrivacy || [
          {
            type: "info",
            text: "Personal data collected during booking and check-in is stored in encrypted, GDPR-compliant hospitality servers.",
          },
          {
            type: "info",
            text: "Guest details are strictly confidential and will never be shared with third parties or advertisers.",
          },
          {
            type: "info",
            text: "Identity documents are recorded digitally only for statutory government portal reporting.",
          },
        ],
      },
      {
        id: "visitor",
        title: "Visitor Policy & Hours",
        icon: "bi-people-fill",
        badge: "Visitor Guidelines",
        color: "#d97706",
        items: customPolicies.visitor || [
          {
            type: "info",
            text: "Visitors are permitted in the hotel lobby and restaurant areas from 9:00 AM to 10:00 PM.",
          },
          {
            type: "warning",
            text: "Visitors are not permitted in guest rooms after 10:00 PM without registering valid photo ID at reception.",
          },
          {
            type: "info",
            text: "Additional room occupancy charges apply if visitors stay overnight.",
          },
        ],
      },
      {
        id: "child_pet",
        title: "Child & Pet Policy",
        icon: "bi-heart-fill",
        badge: "Family Rules",
        color: "#ec4899",
        items: customPolicies.childPet || [
          {
            type: "accepted",
            text: "Children up to 5 years of age stay complimentary when sharing existing bedding with parents.",
          },
          {
            type: "info",
            text: "Children aged 6 years and above are charged as extra guests; rollaway beds available on request.",
          },
          {
            type: "warning",
            text: hotel.petFriendly
              ? "Pets are welcome with prior notification! Pet sanitation fees and house rules apply."
              : "Pets are not allowed on the property (certified service animals permitted with prior notice).",
          },
        ],
      },
      {
        id: "smoking_alcohol",
        title: "Smoking, Alcohol & House Rules",
        icon: "bi-slash-circle-fill",
        badge: "Property Guidelines",
        color: "#dc2626",
        items: customPolicies.smokingAlcohol || [
          {
            type: "warning",
            text: "Smoking is strictly prohibited in all indoor rooms, corridors, and balconies. Designated smoking zones are available outdoors.",
          },
          {
            type: "info",
            text: "Alcohol consumption is permitted inside guest rooms. Outside alcohol is restricted in public dining outlets.",
          },
          {
            type: "warning",
            text: "Quiet hours are observed from 10:30 PM to 7:00 AM. Loud music or parties are not permitted.",
          },
        ],
      },
      {
        id: "accessibility",
        title: "Accessibility & Inclusivity",
        icon: "bi-universal-access",
        badge: "Accessible Property",
        color: "#0284c7",
        items: customPolicies.accessibility || [
          {
            type: "accepted",
            text: "Wheelchair-accessible ramps and automatic doors at hotel main entrance.",
          },
          {
            type: "accepted",
            text: "Spacious elevators with braille controls and voice assistance.",
          },
          {
            type: "info",
            text: "Specially adapted accessible rooms with roll-in showers and grab bars available upon request.",
          },
        ],
      },
    ];
  }, [hotel]);

  const filteredGroups = useMemo(() => {
    if (activeCategory === "all") return policyGroups;
    return policyGroups.filter((g) => g.id === activeCategory);
  }, [policyGroups, activeCategory]);

  return (
    <section className="sb-hd-section" id="section-privacy-policies">
      {/* Section Header */}
      <div className="sb-hd-section-header">
        <h3 className="sb-hd-title">
          <i className="bi bi-shield-check-fill" style={{ color: "#2563eb" }} />
          Privacy, Safety &amp; Property Policies
        </h3>
        <p className="sb-hd-subtitle">
          Essential house rules, guest verification guidelines, security standards, and privacy terms
        </p>
      </div>

      {/* Category Navigation Pills */}
      <div className="sb-hd-privacy-tabs-bar">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`sb-hd-privacy-tab ${activeCategory === cat.id ? "active" : ""}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            <i className={`bi ${cat.icon}`} />
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Policies Grid Layout */}
      <div className="sb-hd-privacy-grid">
        {filteredGroups.map((group) => (
          <div key={group.id} className="sb-hd-privacy-card">
            <div className="sb-hd-privacy-card-header">
              <div
                className="sb-hd-privacy-card-icon"
                style={{ backgroundColor: `${group.color}15`, color: group.color }}
              >
                <i className={`bi ${group.icon}`} />
              </div>
              <div className="sb-hd-privacy-card-title">
                <h4>{group.title}</h4>
                <span
                  className="sb-hd-privacy-badge"
                  style={{ backgroundColor: `${group.color}12`, color: group.color }}
                >
                  {group.badge}
                </span>
              </div>
            </div>

            <ul className="sb-hd-privacy-list">
              {group.items.map((item, idx) => (
                <li key={idx} className={`sb-hd-privacy-item ${item.type}`}>
                  <span className="sb-hd-item-icon">
                    {item.type === "accepted" && (
                      <i className="bi bi-check-circle-fill text-success" />
                    )}
                    {item.type === "warning" && (
                      <i className="bi bi-exclamation-triangle-fill text-warning" />
                    )}
                    {item.type === "info" && (
                      <i className="bi bi-info-circle-fill text-primary" />
                    )}
                  </span>
                  <span className="sb-hd-item-text">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
