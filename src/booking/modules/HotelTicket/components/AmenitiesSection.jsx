import { AMENITY_GROUPS } from "../constants";

export default function AmenitiesSection() {
  return (
    <section className="ht-amenities">
      <h3>Hotel amenities</h3>
      <div className="ht-amenities__grid">
        {AMENITY_GROUPS.map((grp) => (
          <div key={grp.category} className="ht-amenity">
            <strong>{grp.category}</strong>
            <span>{grp.items}</span>
          </div>
        ))}
      </div>
    </section>
  );
}