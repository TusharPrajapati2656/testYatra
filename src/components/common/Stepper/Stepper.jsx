import "./Stepper.css";

/**
 * Shared booking-flow stepper.
 *
 * Replaces the three previously-duplicated implementations:
 * - booking/modules/Stepper/Stepper.jsx      (flight flow)
 * - booking/modules/HotelStepper/HotelStepper.jsx (hotel flow)
 * - pages/Package/modules/Stepper/Stepper.jsx     (package flow, "banded" look)
 *
 * variant="default" reproduces the flight/hotel markup exactly
 * (className="sb-stepper", active class ".active", styles in booking.css).
 *
 * variant="banded" reproduces the package-flow markup exactly
 * (wrapped in .sb-stepper-band > .sb-wrap.sb-stepper, active class ".sb-active",
 * styles in this component's Stepper.css).
 */
export default function Stepper({ steps, currentStep, variant = "default" }) {
  if (variant === "banded") {
    return (
      <div className="sb-stepper-band">
        <div className="sb-wrap sb-stepper">
          {steps.map((label, i) => {
            const step = i + 1;
            const isDone = step < currentStep;
            const isActive = step === currentStep;
            return (
              <div key={label} className={isActive || isDone ? "sb-active" : ""}>
                <span>{isDone ? <i className="bi bi-check-lg" /> : step}</span>
                <b>{label}</b>
                {i < steps.length - 1 && <em />}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="sb-stepper">
      {steps.map((label, i) => (
        <div className={i + 1 <= currentStep ? "active" : ""} key={label}>
          <span>
            {i + 1 < currentStep ? <i className="bi bi-check-lg" /> : i + 1}
          </span>
          <b>{label}</b>
          {i < steps.length - 1 && <em />}
        </div>
      ))}
    </div>
  );
}
