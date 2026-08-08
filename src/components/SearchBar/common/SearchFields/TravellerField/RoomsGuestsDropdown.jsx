import { useEffect, useState, useCallback, useRef } from 'react';
import PropTypes from 'prop-types';
import './RoomsGuestsDropdown.css';

function Stepper({
  value,
  min,
  max,
  onChange,
  activeColor,
  labelId,
  ariaLabel,
}) {
  const listRef = useRef(null);
  const options = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  const canDecrement = value > min;
  const canIncrement = value < max;

  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.querySelector('.is-active');
      if (activeEl) {
        activeEl.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        });
      }
    }
  }, [value]);

  return (
    <div className="rg-stepper" role="group" aria-labelledby={labelId}>
      <button
        type="button"
        className="rg-stepper-btn rg-stepper-btn--control"
        onClick={() => canDecrement && onChange(value - 1)}
        disabled={!canDecrement}
        aria-label={`Decrease ${ariaLabel}`}
      >
        −
      </button>

      <ul className="rg-pill-list" ref={listRef} aria-label={ariaLabel}>
        {options.map((num) => {
          const isActive = value === num;
          return (
            <li key={num}>
              <button
                type="button"
                className={`rg-pill-btn${isActive ? ' is-active' : ''}`}
                aria-pressed={isActive}
                onClick={() => onChange(num)}
              >
                {num}
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        className="rg-stepper-btn rg-stepper-btn--control"
        onClick={() => canIncrement && onChange(value + 1)}
        disabled={!canIncrement}
        aria-label={`Increase ${ariaLabel}`}
      >
        +
      </button>
    </div>
  );
}

Stepper.propTypes = {
  value: PropTypes.number.isRequired,
  min: PropTypes.number.isRequired,
  max: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  activeColor: PropTypes.string.isRequired,
  labelId: PropTypes.string.isRequired,
  ariaLabel: PropTypes.string.isRequired,
};

/**
 * Rooms & Guests selection panel matching the design reference.
 *
 * @param {object} props
 * @param {{ adults: number, children: number }[]} [props.initialRooms]
 * @param {(payload: {
 *   rooms: number,
 *   adults: number,
 *   children: number,
 *   roomConfigs: { adults: number, children: number }[],
 *   isExplicitApply?: boolean
 * }) => void} props.onApply
 * @param {() => void} [props.onCancel]
 * @param {number} [props.maxRooms=20]
 * @param {number} [props.maxAdults=40]
 * @param {number} [props.maxChildren=40]
 * @param {string} [props.className]
 */
export default function RoomsGuestsDropdown({
  initialRooms = [{ adults: 2, children: 0 }],
  onApply,
  onCancel,
  maxRooms = 20,
  maxAdults = 40,
  maxChildren = 40,
  className = '',
}) {
  const [rooms, setRooms] = useState(() =>
    Math.max(1, initialRooms?.length || 1),
  );
  const [adults, setAdults] = useState(() =>
    Math.max(
      1,
      initialRooms?.reduce((sum, r) => sum + (Number(r.adults) || 0), 0) || 2,
    ),
  );
  const [children, setChildren] = useState(() =>
    Math.max(
      0,
      initialRooms?.reduce((sum, r) => sum + (Number(r.children) || 0), 0) || 0,
    ),
  );

  useEffect(() => {
    if (!initialRooms?.length) return;
    setRooms(Math.max(1, initialRooms.length));
    setAdults(
      Math.max(
        1,
        initialRooms.reduce((sum, r) => sum + (Number(r.adults) || 0), 0),
      ),
    );
    setChildren(
      Math.max(
        0,
        initialRooms.reduce((sum, r) => sum + (Number(r.children) || 0), 0),
      ),
    );
  }, [initialRooms]);

  const buildPayload = useCallback(
    (newRooms, newAdults, newChildren, isExplicitApply = false) => {
      const baseAdults = Math.max(1, Math.floor(newAdults / newRooms));
      const extraAdults = newAdults % newRooms;
      const baseChildren = Math.floor(newChildren / newRooms);
      const extraChildren = newChildren % newRooms;

      const roomConfigs = Array.from({ length: newRooms }, (_, i) => ({
        adults: Math.max(1, baseAdults + (i < extraAdults ? 1 : 0)),
        children: baseChildren + (i < extraChildren ? 1 : 0),
      }));

      return {
        rooms: newRooms,
        adults: newAdults,
        children: newChildren,
        roomConfigs,
        isExplicitApply,
      };
    },
    [],
  );

  const handleRoomsChange = (val) => {
    setRooms(val);
  };

  const handleAdultsChange = (val) => {
    setAdults(val);
  };

  const handleChildrenChange = (val) => {
    setChildren(val);
  };

  const handleApply = () => {
    onApply?.(buildPayload(rooms, adults, children, true));
  };

  const summary = `${rooms} Room${rooms !== 1 ? 's' : ''}, ${adults} Adult${adults !== 1 ? 's' : ''}, ${children} Child${children !== 1 ? 'ren' : ''}`;

  return (
    <div
      className={`rg-dropdown ${className}`.trim()}
      role="dialog"
      aria-label="Guests and Rooms"
      aria-modal="true"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="rg-scroll-area">
        {/* Rooms row */}
        <div className="rg-row">
          <div className="rg-icon-card rg-icon-card--rooms">
            <svg className="rg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M3 7v11h18V7H3zm2 2h14v3H5V9zm0 5h4v2H5v-2zm6 0h8v2h-8v-2z"
                fill="currentColor"
              />
              <path
                d="M7 5h10a1 1 0 011 1v1H6V6a1 1 0 011-1z"
                fill="currentColor"
                opacity="0.7"
              />
            </svg>
            <span className="rg-icon-label">Rooms</span>
          </div>
          <div className="rg-controls">
            <Stepper
              value={rooms}
              min={1}
              max={maxRooms}
              onChange={handleRoomsChange}
              activeColor="#2563eb"
              labelId="rg-rooms-label"
              ariaLabel="Rooms"
            />
            <p className="rg-hint" id="rg-rooms-label">
              <span className="rg-hint-icon" aria-hidden="true">ⓘ</span>
              How many rooms do you need?
            </p>
          </div>
        </div>

        {/* Adults row */}
        <div className="rg-row">
          <div className="rg-icon-card rg-icon-card--adults">
            <svg className="rg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <span className="rg-icon-label">Adults</span>
          </div>
          <div className="rg-controls">
            <Stepper
              value={adults}
              min={1}
              max={maxAdults}
              onChange={handleAdultsChange}
              activeColor="#16a34a"
              labelId="rg-adults-label"
              ariaLabel="Adults"
            />
            <p className="rg-hint rg-hint--green" id="rg-adults-label">
              <span className="rg-hint-icon" aria-hidden="true">ⓘ</span>
              Ages 12 years and above
            </p>
          </div>
        </div>

        {/* Children row */}
        <div className="rg-row">
          <div className="rg-icon-card rg-icon-card--children">
            <svg className="rg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="9" r="4" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M8 14c-2 1-3 3-3 5h14c0-2-1-4-3-5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="9.5" cy="8.5" r="0.8" fill="currentColor" />
              <circle cx="14.5" cy="8.5" r="0.8" fill="currentColor" />
            </svg>
            <span className="rg-icon-label">Children</span>
          </div>
          <div className="rg-controls">
            <Stepper
              value={children}
              min={0}
              max={maxChildren}
              onChange={handleChildrenChange}
              activeColor="#ea580c"
              labelId="rg-children-label"
              ariaLabel="Children"
            />
            <p className="rg-hint rg-hint--orange" id="rg-children-label">
              <span className="rg-hint-icon" aria-hidden="true">ⓘ</span>
              Ages below 12 years
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="rg-actions">
        {onCancel && (
          <button type="button" className="rg-cancel-btn" onClick={onCancel}>
            Cancel
          </button>
        )}
        <div className="rg-summary" aria-live="polite">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" />
            <path
              d="M3 19c0-2.8 2.5-5 6-5s6 2.2 6 5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="17" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.6" />
            <path
              d="M14 19c.4-1.8 1.8-3.2 4-3.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <span>{summary}</span>
        </div>
        <button type="button" className="rg-apply-btn" onClick={handleApply}>
          Apply
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path
              d="M2 7h10M8 3l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </footer>
    </div>
  );
}

RoomsGuestsDropdown.propTypes = {
  initialRooms: PropTypes.arrayOf(
    PropTypes.shape({
      adults: PropTypes.number,
      children: PropTypes.number,
    }),
  ),
  onApply: PropTypes.func.isRequired,
  onCancel: PropTypes.func,
  maxRooms: PropTypes.number,
  maxAdults: PropTypes.number,
  maxChildren: PropTypes.number,
  className: PropTypes.string,
};