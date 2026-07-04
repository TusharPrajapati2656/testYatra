import "./HotelStepper.css";

export default function HotelStepper({ active }) {
  const steps = ["Guest details", "Review", "Payment", "Confirmation"];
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
