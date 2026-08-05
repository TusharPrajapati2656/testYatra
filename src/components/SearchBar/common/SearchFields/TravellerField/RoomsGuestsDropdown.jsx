import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import './RoomsGuestsDropdown.css';

const generateOptions = (start, count) =>
  Array.from({ length: count }, (_, i) => start + i);

function NumberSelector({ options, selectedValue, onChange, labelId }) {
  return (
    <ul className="rg-pill-list" aria-labelledby={labelId}>
      {options.map((num) => {
        const isActive = selectedValue === num;
        return (
          <li key={num} className="rg-pill-item">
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
  );
}

NumberSelector.propTypes = {
  options: PropTypes.arrayOf(PropTypes.number).isRequired,
  selectedValue: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  labelId: PropTypes.string.isRequired,
};

/**
 * Standalone Rooms & Guests dropdown panel.
 * Use inside any field, modal, or compact search bar.
 *
 * @param {object} props
 * @param {{ adults: number, children: number }[]} [props.initialRooms]
 * @param {(payload: {
 *   rooms: number,
 *   adults: number,
 *   children: number,
 *   roomConfigs: { adults: number, children: number }[]
 * }) => void} props.onApply
 * @param {() => void} [props.onCancel]
 * @param {number} [props.maxRooms=20]
 * @param {number} [props.maxAdultsPerRoom=40]
 * @param {number} [props.maxChildrenPerRoom=40]
 * @param {string} [props.className]
 */
export default function RoomsGuestsDropdown({
  initialRooms = [{ adults: 2, children: 0 }],
  onApply,
  onCancel,
  maxRooms = 20,
  maxAdultsPerRoom = 40,
  maxChildrenPerRoom = 40,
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

  // Re-sync when parent re-opens with new values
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

  const adultOptions = generateOptions(1, maxAdultsPerRoom);
  const childOptions = generateOptions(0, maxChildrenPerRoom + 1);
  const roomOptions = generateOptions(1, maxRooms);

  const notifyChange = (newRooms, newAdults, newChildren, isExplicitApply = false) => {
    const baseAdults = Math.max(1, Math.floor(newAdults / newRooms));
    const extraAdults = newAdults % newRooms;
    const baseChildren = Math.floor(newChildren / newRooms);
    const extraChildren = newChildren % newRooms;

    const roomConfigs = Array.from({ length: newRooms }, (_, i) => ({
      adults: Math.max(1, baseAdults + (i < extraAdults ? 1 : 0)),
      children: baseChildren + (i < extraChildren ? 1 : 0),
    }));

    onApply?.({
      rooms: newRooms,
      adults: newAdults,
      children: newChildren,
      roomConfigs,
      isExplicitApply,
    });
  };

  const handleRoomCountChange = (newCount) => {
    setRooms(newCount);
    notifyChange(newCount, adults, children, false);
  };

  const handleAdultsChange = (newAdults) => {
    setAdults(newAdults);
    notifyChange(rooms, newAdults, children, false);
  };

  const handleChildrenChange = (newChildren) => {
    setChildren(newChildren);
    notifyChange(rooms, adults, newChildren, false);
  };

  const handleApply = () => {
    notifyChange(rooms, adults, children, true);
  };

  return (
    <div
      className={`rg-dropdown ${className}`.trim()}
      role="dialog"
      aria-label="Rooms and guests"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="rg-scroll-area">
        <div className="rg-selection-row">
          <div className="rg-selection-label" id="rg-rooms-label">
            Rooms
          </div>
          <div className="rg-pill-scroll">
            <NumberSelector
              labelId="rg-rooms-label"
              options={roomOptions}
              selectedValue={rooms}
              onChange={handleRoomCountChange}
            />
          </div>
        </div>

        <div className="rg-selection-row">
          <div className="rg-selection-label" id="rg-adults-label">
            Adults
            <span className="rg-selection-sub">≥ 12 yrs</span>
          </div>
          <div className="rg-pill-scroll">
            <NumberSelector
              labelId="rg-adults-label"
              options={adultOptions}
              selectedValue={adults}
              onChange={handleAdultsChange}
            />
          </div>
        </div>

        <div className="rg-selection-row">
          <div className="rg-selection-label" id="rg-children-label">
            Children
            <span className="rg-selection-sub">&lt; 12 yrs</span>
          </div>
          <div className="rg-pill-scroll">
            <NumberSelector
              labelId="rg-children-label"
              options={childOptions}
              selectedValue={children}
              onChange={handleChildrenChange}
            />
          </div>
        </div>
      </div>

      <footer className="rg-actions">
        <div className="rg-actions-right">
          {onCancel && (
            <button type="button" className="rg-cancel-btn" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="button" className="rg-apply-btn" onClick={handleApply}>
            APPLY
          </button>
        </div>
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
  maxAdultsPerRoom: PropTypes.number,
  maxChildrenPerRoom: PropTypes.number,
  className: PropTypes.string,
};