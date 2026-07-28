import { useState } from "react";
import "./Tooltip.css";

const Tooltip = ({
  children,
  message,
  position = "right",
  width = 220,
  className = "",
}) => {
  const [show, setShow] = useState(false);

  return (
    <div
      className={`warning-tooltip-container ${className}`}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}

      {show && (
        <div
          className={`warning-tooltip ${position}`}
          style={{ width }}
        >
          {message}
        </div>
      )}
    </div>
  );
};

export default Tooltip;