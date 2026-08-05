import { useMemo } from 'react';
import PropTypes from 'prop-types';
import RoomsGuestsDropdown from './RoomsGuestsDropdown';
import guestIcon from '../../../../../assets/icons/guest.png';

export default function RoomsGuestsField({
  fieldRef,
  label = 'Rooms & Guests',
  rooms = 1,
  adults = 2,
  childrenCount = 0,
  onRoomsChange,
  onAdultsChange,
  onChildrenChange,
  onRoomConfigsChange,
  showDropdown,
  setShowDropdown,
  classNames = {},
  maxRooms = 20,
  maxAdultsPerRoom = 40,
  maxChildrenPerRoom = 40,
  initialRoomConfigs,
  icon = guestIcon,
}) {
  const cx = {
    cell: 'common-field-cell',
    inner: 'common-field-inner',
    label: 'common-field-label',
    display: 'hsb-rooms-guests-display',
    bigValue: 'common-big-city',
    unitLabel: 'hsb-room-label',
    subtitle: 'common-sub-city',
    ...classNames,
  };

  const seedRooms = useMemo(() => {
    if (initialRoomConfigs?.length) return initialRoomConfigs;

    // Distribute totals across `rooms` for reopen sync
    const count = Math.max(1, Number(rooms) || 1);
    const totalAdults = Math.max(1, Number(adults) || 1);
    const totalChildren = Math.max(0, Number(childrenCount) || 0);

    const baseAdults = Math.floor(totalAdults / count);
    const extraAdults = totalAdults % count;
    const baseChildren = Math.floor(totalChildren / count);
    const extraChildren = totalChildren % count;

    return Array.from({ length: count }, (_, i) => ({
      adults: Math.max(1, baseAdults + (i < extraAdults ? 1 : 0)),
      children: baseChildren + (i < extraChildren ? 1 : 0),
    }));
  }, [initialRoomConfigs, rooms, adults, childrenCount]);

  const totalGuests = (Number(adults) || 0) + (Number(childrenCount) || 0);

  const handleApply = ({
    rooms: r,
    adults: a,
    children: c,
    roomConfigs,
    isExplicitApply,
  }) => {
    onRoomsChange?.(r - rooms, r);
    onAdultsChange?.(a - adults, a);
    onChildrenChange?.(c - childrenCount, c);
    onRoomConfigsChange?.(roomConfigs);
    if (isExplicitApply) {
      setShowDropdown?.(false);
    }
  };

  return (
    <div ref={fieldRef} className={cx.cell}>
      <div
        className={cx.inner}
        onClick={() => setShowDropdown?.((v) => !v)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setShowDropdown?.((v) => !v);
          }
        }}
      >
        <div className={cx.label}>
          {icon && (
            <span className="common-field-icon">
              {typeof icon === "string" ? (
                <img src={icon} alt="" className="common-field-icon-img" />
              ) : (
                icon
              )}
            </span>
          )}
          <span>{label}</span>
        </div>
        <div className={cx.display}>
          <span className={cx.bigValue}>{rooms}</span>
          <span className={cx.unitLabel}>
            Room{rooms > 1 ? 's' : ''}
          </span>
        </div>
        <div className={cx.subtitle}>
          {totalGuests} Guest{totalGuests !== 1 ? 's' : ''}
        </div>
      </div>

      {showDropdown && (
        <RoomsGuestsDropdown
          initialRooms={seedRooms}
          maxRooms={maxRooms}
          maxAdultsPerRoom={maxAdultsPerRoom}
          maxChildrenPerRoom={maxChildrenPerRoom}
          onApply={handleApply}
          onCancel={() => setShowDropdown?.(false)}
        />
      )}
    </div>
  );
}

RoomsGuestsField.propTypes = {
  fieldRef: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.shape({ current: PropTypes.any }),
  ]),
  label: PropTypes.string,
  rooms: PropTypes.number,
  adults: PropTypes.number,
  childrenCount: PropTypes.number,
  onRoomsChange: PropTypes.func,
  onAdultsChange: PropTypes.func,
  onChildrenChange: PropTypes.func,
  onRoomConfigsChange: PropTypes.func,
  showDropdown: PropTypes.bool,
  setShowDropdown: PropTypes.func,
  classNames: PropTypes.object,
  maxRooms: PropTypes.number,
  maxAdultsPerRoom: PropTypes.number,
  maxChildrenPerRoom: PropTypes.number,
  initialRoomConfigs: PropTypes.array,
};