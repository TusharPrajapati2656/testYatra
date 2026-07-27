import React from "react";
import Skeleton from "./Skeleton";

export default function SkeletonCircle({
  size = "4rem",
  className = "",
  ...props
}) {
  return (
    <Skeleton
      className={`skeleton-circle ${className}`}
      width={size}
      height={size}
      {...props}
    />
  );
}