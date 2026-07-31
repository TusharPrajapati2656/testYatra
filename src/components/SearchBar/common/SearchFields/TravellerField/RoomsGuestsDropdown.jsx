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
 * @param {number} [props.maxRooms=4]
 * @param {number} [props.maxAdultsPerRoom=12]
 * @param {number} [props.maxChildrenPerRoom=10]
 * @param {string} [props.className]
 */
export default function RoomsGuestsDropdown({
  initialRooms = [{ adults: 2, children: 0 }],
  onApply,
  onCancel,
  maxRooms = 4,
  maxAdultsPerRoom = 12,
  maxChildrenPerRoom = 10,
  className = '',
}) {
  const [roomConfigs, setRoomConfigs] = useState(() =>
    initialRooms.length > 0
      ? initialRooms.map((r) => ({
          adults: Math.max(1, Number(r.adults) || 1),
          children: Math.max(0, Number(r.children) || 0),
        }))
      : [{ adults: 2, children: 0 }],
  );

  // Re-sync when parent re-opens with new values
  useEffect(() => {
    if (!initialRooms?.length) return;
    setRoomConfigs(
      initialRooms.map((r) => ({
        adults: Math.max(1, Number(r.adults) || 1),
        children: Math.max(0, Number(r.children) || 0),
      })),
    );
  }, [initialRooms]);

  const adultOptions = generateOptions(1, maxAdultsPerRoom);
  const childOptions = generateOptions(0, maxChildrenPerRoom + 1);

  const updateRoom = (index, field, value) => {
    setRoomConfigs((prev) =>
      prev.map((room, i) => (i === index ? { ...room, [field]: value } : room)),
    );
  };

  const addRoom = (e) => {
    e?.stopPropagation?.();
    setRoomConfigs((prev) => {
      if (prev.length >= maxRooms) return prev;
      return [...prev, { adults: 1, children: 0 }];
    });
  };

  const removeRoom = (index) => {
    setRoomConfigs((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleApply = () => {
    const rooms = roomConfigs.length;
    const adults = roomConfigs.reduce((sum, r) => sum + r.adults, 0);
    const children = roomConfigs.reduce((sum, r) => sum + r.children, 0);

    onApply?.({
      rooms,
      adults,
      children,
      roomConfigs: roomConfigs.map((r) => ({ ...r })),
    });
  };

  return (
    <div
      className={`rg-dropdown ${className}`.trim()}
      role="dialog"
      aria-label="Rooms and guests"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="rg-scroll-area">
        {roomConfigs.map((room, idx) => (
          <section key={idx} className="rg-room-section">
            <header className="rg-room-header">
              <span>Room {idx + 1}</span>
              {idx > 0 && (
                <button
                  type="button"
                  className="rg-room-remove"
                  onClick={() => removeRoom(idx)}
                >
                  Remove
                </button>
              )}
            </header>

            <div className="rg-selection-row">
              <div className="rg-selection-label" id={`rg-adults-${idx}`}>
                Adults
                <span className="rg-selection-sub">≥ 12 yrs</span>
              </div>
              <div className="rg-pill-scroll">
                <NumberSelector
                  labelId={`rg-adults-${idx}`}
                  options={adultOptions}
                  selectedValue={room.adults}
                  onChange={(val) => updateRoom(idx, 'adults', val)}
                />
              </div>
            </div>

            <div className="rg-selection-row">
              <div className="rg-selection-label" id={`rg-children-${idx}`}>
                Children
                <span className="rg-selection-sub">&lt; 12 yrs</span>
              </div>
              <div className="rg-pill-scroll">
                <NumberSelector
                  labelId={`rg-children-${idx}`}
                  options={childOptions}
                  selectedValue={room.children}
                  onChange={(val) => updateRoom(idx, 'children', val)}
                />
              </div>
            </div>
          </section>
        ))}
      </div>

      <footer className="rg-actions">
        {roomConfigs.length < maxRooms ? (
          <button type="button" className="rg-add-room-btn" onClick={addRoom}>
            + Add Another Room
          </button>
        ) : (
          <span className="rg-selection-sub">Max {maxRooms} rooms reached</span>
        )}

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