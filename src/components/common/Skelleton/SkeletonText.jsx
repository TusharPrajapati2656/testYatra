import React from "react";
import Skeleton from "./Skeleton";

export default function SkeletonText({
  lines = 1,
  width,
  height,
  className = "",
  ...props
}) {
  return (
    <>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          className={`skeleton-text ${className}`}
          width={index === lines - 1 && lines > 1 ? "70%" : width}
          height={height}
          {...props}
        />
      ))}
    </>
  );
}