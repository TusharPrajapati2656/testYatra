import { useEffect, useState } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { useFloating, autoUpdate, offset, flip, shift, FloatingPortal } from "@floating-ui/react";
import "./DobPicker.css";

// Airline age-bracket rules (age measured on the travel date):
//   Adult  — 12 years and above  -> DOB at least 12 years before travel date
//   Child  — 2 up to 12 years   -> DOB between 12 and 2 years before travel date
//   Infant — under 2 years      -> DOB less than 2 years before travel date (and not after it)
function shiftYears(base, years, days = 0) {
  const d = new Date(base.getFullYear() - years, base.getMonth(), base.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

function paxBounds(paxType, travelDate) {
  if (paxType === "adult") return { max: shiftYears(travelDate, 12) };
  if (paxType === "child") return { min: shiftYears(travelDate, 12, 1), max: shiftYears(travelDate, 2) };
  if (paxType === "infant") return { min: shiftYears(travelDate, 2, 1), max: travelDate };
  return { max: travelDate };
}

function fmtDisplay(value) {
  if (!value) return "";
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return value;
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

// value/onChange are 'YYYY-MM-DD' strings.
//
// Two modes:
//  - DOB mode (default): paxType ('adult'|'child'|'infant') caps the pick to
//    the airline age bracket, measured against `travelDate` — dates can
//    never be in the future.
//  - Forward-date mode (pass `minSelectableDate`): for dates that must be on
//    or after a floor with no age logic involved (e.g. passport expiry must
//    be >= departure + 6 months) — future dates are expected here, so the
//    "no future birthdates" clamp doesn't apply.
export function DobPicker({
  value, onChange, placeholder = "Date of Birth", required, maxDate, style, className = "form-input",
  paxType, travelDate, minSelectableDate, maxSelectableDate, hintText,
}) {
  const today = maxDate ?? new Date();
  const travel = travelDate ? new Date(travelDate) : today;
  const isForwardMode = !!minSelectableDate;

  const bounds = isForwardMode
    ? {
        min: new Date(`${minSelectableDate}T00:00:00`),
        max: maxSelectableDate
          ? new Date(`${maxSelectableDate}T00:00:00`)
          : new Date(today.getFullYear() + 20, today.getMonth(), today.getDate()),
      }
    : paxBounds(paxType, travel);
  // Never allow a future birthdate — doesn't apply in forward mode, where
  // future dates are the whole point.
  const effectiveMax = isForwardMode || bounds.max <= today ? bounds.max : today;
  const effectiveMin = bounds.min;

  // Land the calendar in the valid window when nothing's picked yet —
  // the earliest valid date in forward mode, the pax type's bracket for
  // DOB, otherwise the previous "30 years back" default for an
  // unrestricted adult field.
  const defaultView = isForwardMode
    ? effectiveMin
    : paxType
      ? effectiveMax
      : new Date(today.getFullYear() - 30, today.getMonth(), 1);

  const [open, setOpen] = useState(false);
  const { refs, floatingStyles } = useFloating({
    open,
    placement: "bottom-start",
    whileElementsMounted: autoUpdate,
    middleware: [offset(8), flip(), shift()],
  });

  const parsed = value ? new Date(value) : null;
  const [viewYear, setViewYear] = useState(parsed?.getFullYear() ?? defaultView.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed?.getMonth() ?? defaultView.getMonth());

  useEffect(() => {
    if (!parsed) return;
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e) {
      const target = e.target;
      if (refs.domReference.current?.contains(target)) return;
      if (refs.floating.current?.contains(target)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const maxYear = effectiveMax.getFullYear();
  const minYear = effectiveMin ? effectiveMin.getFullYear() : maxYear - 100;
  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => maxYear - i);

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const cellValue = (d) => `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const isDisabled = (d) => {
    const dt = new Date(viewYear, viewMonth, d);
    if (dt > effectiveMax) return true;
    if (effectiveMin && dt < effectiveMin) return true;
    return false;
  };

  function changeMonth(delta) {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setViewMonth(m);
    setViewYear(y);
  }

  return (
    <div ref={refs.setReference}>
      <div className={className} style={style} onClick={() => setOpen((v) => !v)}>
        <div className={`dob-field ${!value ? "dob-field-placeholder" : ""}`}>
          <CalendarIcon size={15} />
          <span>{value ? fmtDisplay(value) : `${placeholder}${required ? " *" : ""}`}</span>
        </div>
      </div>

      {open && (
        <FloatingPortal>
          <div ref={refs.setFloating} style={floatingStyles} className="dob-pop">
            <div className="dob-pop-head">
              <button type="button" className="dob-pop-nav" onClick={() => changeMonth(-1)}><ChevronLeft size={14} /></button>
              <select value={viewMonth} onChange={(e) => setViewMonth(Number(e.target.value))}>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i} value={i}>{new Date(2000, i, 1).toLocaleString("default", { month: "long" })}</option>
                ))}
              </select>
              <select value={viewYear} onChange={(e) => setViewYear(Number(e.target.value))}>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
              <button type="button" className="dob-pop-nav" onClick={() => changeMonth(1)}><ChevronRight size={14} /></button>
            </div>
            <div className="dob-weekdays">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => <span key={d}>{d}</span>)}
            </div>
            <div className="dob-grid">
              {cells.map((d, i) => d ? (
                <button
                  key={cellValue(d)}
                  type="button"
                  className={`dob-day ${value === cellValue(d) ? "dob-day-sel" : ""}`}
                  disabled={isDisabled(d)}
                  onClick={() => { onChange(cellValue(d)); setOpen(false); }}
                >
                  {d}
                </button>
              ) : <span key={`e-${i}`} className="dob-empty" />)}
            </div>
            {(hintText || paxType) && (
              <div className="dob-hint">
                {hintText}
                {!hintText && paxType === "adult" && "12 years or older on the travel date"}
                {!hintText && paxType === "child" && "2 up to 12 years old on the travel date"}
                {!hintText && paxType === "infant" && "Under 2 years old on the travel date"}
              </div>
            )}
          </div>
        </FloatingPortal>
      )}
    </div>
  );
}

export default DobPicker;
