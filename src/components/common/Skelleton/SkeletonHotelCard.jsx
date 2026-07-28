import React from "react";
import Skeleton from "./Skeleton";
import "./Skeleton.css";

// Mirrors .sb-hotel-card-item's real layout (HotelResults.css) — a
// horizontal media + content card — so it doesn't shift size once real
// cards replace it.
export default function SkeletonHotelCard() {
  return (
    <div className="sb-hotel-card-item sb-hotel-card-item--skeleton">
      <div className="sb-hotel-card-media">
        <Skeleton width="100%" height="100%" borderRadius="0" />
      </div>

      <div className="sb-hotel-card-main">
        <div className="sb-hotel-card-header">
          <div>
            <div className="sb-hotel-title-row">
              <Skeleton width="16rem" height="1.6rem" />
            </div>
            <Skeleton width="12rem" height="1.2rem" style={{ marginTop: "0.6rem" }} />
          </div>
          <Skeleton width="5rem" height="4rem" borderRadius="0.4rem" />
        </div>

        <div className="sb-hotel-card-tags">
          <Skeleton width="9rem" height="1.4rem" borderRadius="0.4rem" />
          <Skeleton width="7rem" height="1.4rem" borderRadius="0.4rem" />
        </div>

        <div className="sb-hotel-card-footer">
          <Skeleton width="14rem" height="1.2rem" />
          <div>
            <Skeleton width="8rem" height="1.8rem" />
          </div>
        </div>
      </div>
    </div>
  );
}
