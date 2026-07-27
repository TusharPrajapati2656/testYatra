import React from "react";
import Skeleton from "./Skeleton";
import "./Skeleton.css";

export default function SkeletonCard() {
  return (
    <div className="skeleton-flight-card">
      {/* Header Section */}
      <div className="skeleton-flight-header">
        <div className="skeleton-airline-info">
          <Skeleton className="skeleton-logo" />
          <div className="skeleton-airline-text">
            <Skeleton width="10rem" height="1.2rem" />
            <Skeleton width="5rem" height="0.9rem" />
          </div>
        </div>
        <Skeleton width="8rem" height="1.8rem" borderRadius="99rem" />
      </div>

      {/* Main Flight Data */}
      <div className="skeleton-flight-body">
        {/* Departure */}
        <div className="skeleton-time-block">
          <Skeleton width="6rem" height="1.8rem" />
          <Skeleton width="4rem" height="0.9rem" />
        </div>

        {/* Route / Duration Graphic */}
        <div className="skeleton-route-block">
          <Skeleton width="5rem" height="0.9rem" />
          <div className="skeleton-route-line-wrap">
            <Skeleton width="0.6rem" height="0.6rem" borderRadius="50%" />
            <Skeleton width="100%" height="0.2rem" />
            <Skeleton width="0.6rem" height="0.6rem" borderRadius="50%" />
          </div>
          <Skeleton width="4.5rem" height="0.8rem" />
        </div>

        {/* Arrival */}
        <div className="skeleton-time-block">
          <Skeleton width="6rem" height="1.8rem" />
          <Skeleton width="4rem" height="0.9rem" />
        </div>

        {/* Price Tag */}
        <div className="skeleton-price-block">
          <Skeleton width="7rem" height="1.8rem" />
          <Skeleton width="4.5rem" height="0.8rem" />
        </div>
      </div>

      {/* Footer Section */}
      <div className="skeleton-flight-footer">
        <div className="skeleton-tags">
          <Skeleton width="6rem" height="1.4rem" borderRadius="0.4rem" />
          <Skeleton width="8rem" height="1.4rem" borderRadius="0.4rem" />
        </div>
        <Skeleton width="9rem" height="2.8rem" borderRadius="0.8rem" />
      </div>
    </div>
  );
}