import React from "react";
import SkeletonCircle from "./SkeletonCircle";

export default function SkeletonAvatar({
  size = "4.8rem",
  className = "",
  ...props
}) {
  return <SkeletonCircle size={size} className={className} {...props} />;
}