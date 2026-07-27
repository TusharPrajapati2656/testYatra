import React from "react";
import Skeleton from "./Skeleton";

export default function SkeletonImage({
  height = "18rem",
  width = "100%",
  className = "",
  ...props
}) {
  return (
    <Skeleton
      className={`skeleton-image ${className}`}
      width={width}
      height={height}
      {...props}
    />
  );
}