import Payment from "../Payment/Payment";
import "./Stepper.css";

export default function Stepper({ active }) {
  const steps = [
    "Traveller details",
    "Seat selection",
    "Payment",
    "Confirmation",
  ];
  return (
    <div className="sb-stepper">
      {steps.map((s, i) => (
        <div className={i + 1 <= active ? "active" : ""} key={s}>
          <span>
            {i + 1 < active ? <i className="bi bi-check-lg" /> : i + 1}
          </span>
          <b>{s}</b>
          {i < steps.length - 1 && <em />}
        </div>
      ))}
    </div>
  );
}
