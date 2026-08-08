import { useMemo } from "react";
import { AMENITY_GROUPS } from "../constants";

const CAT_ICONS = {
  "Common Area": "bi-building",
  "Business Center": "bi-briefcase",
  "General Services": "bi-bell",
  "Basic Facilities": "bi-house-gear",
  "Safety & Security": "bi-shield-lock",
};

/**
 * Shortest-Column Greedy Distribution Algorithm.
 * Dynamically balances categories across N columns based on estimated height
 * (header base weight + items count) to eliminate empty whitespace gaps.
 */
function distributeCategories(groups = [], numColumns = 3) {
  if (!Array.isArray(groups) || groups.length === 0) {
    return Array.from({ length: numColumns }, () => []);
  }

  const columns = Array.from({ length: numColumns }, () => []);
  const colHeights = Array(numColumns).fill(0);

  groups.forEach((group) => {
    const itemsCount = Array.isArray(group.items) ? group.items.length : 1;
    // Estimated height weight: base header cost (2) + items count
    const weight = 2 + itemsCount;

    // Find index of column with minimum accumulated height
    let shortestIndex = 0;
    for (let i = 1; i < numColumns; i++) {
      if (colHeights[i] < colHeights[shortestIndex]) {
        shortestIndex = i;
      }
    }

    columns[shortestIndex].push(group);
    colHeights[shortestIndex] += weight;
  });

  return columns;
}

export default function AmenitiesSection({ amenityGroups = AMENITY_GROUPS }) {
  const columns = useMemo(
    () => distributeCategories(amenityGroups, 3),
    [amenityGroups],
  );

  return (
    <section className="ht-amenities">
      <div className="ht-section-title">
        <span className="ht-ico">
          <i className="bi bi-grid-1x2" aria-hidden="true" />
        </span>
        Amenities
      </div>

      <div className="ht-amenities__cols">
        {columns.map((colGroups, colIdx) => (
          <div key={`col-${colIdx}`} className="ht-amenities__col">
            {colGroups.map((grp) => (
              <div key={grp.category} className="ht-amenity">
                <div className="ht-amenity__header">
                  <i
                    className={`bi ${CAT_ICONS[grp.category] || "bi-check2-circle"}`}
                    aria-hidden="true"
                  />
                  <strong>{grp.category}</strong>
                </div>
                <ul className="ht-amenity__items">
                  {(Array.isArray(grp.items) ? grp.items : [grp.items]).map(
                    (item) => (
                      <li key={item}>
                        <span className="ht-amenity__dot" aria-hidden="true" />
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
