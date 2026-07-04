import "./Stepper.css";

// Merged booking flow into 4 high-level steps (UI-only change, CSS untouched)
const STEPS = ["Select", "Customize", "Review & Pay", "Confirmed"];

export default function Stepper({ active }) {
  return (
    <div className="sb-stepper-band">
      <div className="sb-wrap sb-stepper">
        {STEPS.map((label, i) => {
          const step = i + 1;
          const isDone = step < active;
          const isActive = step === active;
          return (
            <div key={label} className={isActive || isDone ? "sb-active" : ""}>
              <span>{isDone ? <i className="bi bi-check-lg" /> : step}</span>
              <b>{label}</b>
              {i < STEPS.length - 1 && <em />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
