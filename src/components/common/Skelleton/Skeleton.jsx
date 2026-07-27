import React from "react";
import "./Skeleton.css";

export default function Skeleton({
  width,
  height,
  borderRadius,
  className = "",
  style = {},
  ...props
}) {
  const customStyles = {
    ...(width && { width: typeof width === "number" ? `${width / 10}rem` : width }),
    ...(height && { height: typeof height === "number" ? `${height / 10}rem` : height }),
    ...(borderRadius && {
      borderRadius: typeof borderRadius === "number" ? `${borderRadius / 10}rem` : borderRadius,
    }),
    ...style,
  };

  return (
    <div
      className={`skeleton-base ${className}`}
      style={customStyles}
      {...props}
    />
  );
}