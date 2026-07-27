import React from "react";
import Skeleton from "./Skeleton";
import "./Skeleton.css";

export default function SkeletonHotelCard() {
  return (
    <div className="skeleton-hotel-card">
      {/* Media Image Area */}
      <div className="skeleton-hotel-media">
        <Skeleton width="100%" height="100%" borderRadius="0.8rem" />
      </div>

      {/* Content Details Area */}
      <div className="skeleton-hotel-content">
        <div className="skeleton-hotel-top">
          <div className="skeleton-hotel-title-wrap">
            <Skeleton width="65%" height="2rem" />
            <Skeleton width="40%" height="1.4rem" />
          </div>
          <Skeleton width="4.5rem" height="2.4rem" borderRadius="0.6rem" />
        </div>

        {/* Badges / Tags */}
        <div className="skeleton-hotel-tags">
          <Skeleton width="7rem" height="1.6rem" borderRadius="0.4rem" />
          <Skeleton width="9rem" height="1.6rem" borderRadius="0.4rem" />
        </div>

        {/* Amenities */}
        <div className="skeleton-hotel-amenities">
          <Skeleton width="5rem" height="1.4rem" borderRadius="0.4rem" />
          <Skeleton width="6rem" height="1.4rem" borderRadius="0.4rem" />
          <Skeleton width="5.5rem" height="1.4rem" borderRadius="0.4rem" />
        </div>

        {/* Pricing and Action */}
        <div className="skeleton-hotel-footer">
          <div className="skeleton-hotel-price">
            <Skeleton width="5rem" height="1.2rem" />
            <Skeleton width="9rem" height="2.2rem" />
            <Skeleton width="7rem" height="1.1rem" />
          </div>
          <Skeleton width="11rem" height="3.6rem" borderRadius="0.6rem" />
        </div>
      </div>
    </div>
  );
}
