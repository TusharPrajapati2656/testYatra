import { useEffect, useRef } from "react";
import { toCanvas } from "bwip-js";

// Renders a real IATA BCBP data string (see ../../shared/bcbp.js) as a
// PDF417 barcode — the actual 2D symbology airlines print on boarding
// passes (IATA Resolution 792), not a generic linear barcode.
export default function BoardingPassBarcode({ value, height = 16 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !value) return;
    try {
      toCanvas(canvasRef.current, {
        bcid: "pdf417",
        text: value,
        scale: 2,
        height,
        includetext: false,
        backgroundcolor: "FFFFFF",
      });
    } catch (err) {
      console.error("Failed to render boarding pass barcode", err);
    }
  }, [value, height]);

  return <canvas ref={canvasRef} className="boarding-pass-barcode" />;
}
