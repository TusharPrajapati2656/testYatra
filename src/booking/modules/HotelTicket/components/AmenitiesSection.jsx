import { AMENITY_GROUPS } from "../constants";

export default function AmenitiesSection({ amenityGroups = AMENITY_GROUPS }) {
  return (
    <section className="ht-amenities">
      <h3>Hotel amenities</h3>
      <div className="ht-amenities__grid">
        {amenityGroups.map((grp) => (
          <div key={grp.category} className="ht-amenity">
            <strong>{grp.category}</strong>
            <ul>
              {(Array.isArray(grp.items)
                ? grp.items
                : typeof grp.items === "string"
                ? grp.items.split(",").map((i) => i.trim())
                : []
              ).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}