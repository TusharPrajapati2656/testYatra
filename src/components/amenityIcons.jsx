/**
 * amenityIcons.jsx
 * -----------------------------------------------------------------------
 * Maps an amenity key (from hotelData.js) to its icon + accessible label.
 * Kept separate from HotelCard.jsx so new amenities can be added without
 * touching component markup.
 */

export const AMENITY_META = {
  wifi: {
    label: 'Free WiFi',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
        <path d="M12 18.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM6.3 14.6a8 8 0 0111.4 0l-1.6 1.6a5.8 5.8 0 00-8.2 0zM3 11.3a12.3 12.3 0 0118 0l-1.6 1.6a10 10 0 00-14.8 0z" />
      </svg>
    ),
  },
  pool: {
    label: 'Swimming pool',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
        <path d="M3 17.5c1.2 0 1.2 1 2.4 1s1.2-1 2.4-1 1.2 1 2.4 1 1.2-1 2.4-1 1.2 1 2.4 1 1.2-1 2.4-1 1.2 1 2.4 1v1.5c-1.2 0-1.2-1-2.4-1s-1.2 1-2.4 1-1.2-1-2.4-1-1.2 1-2.4 1-1.2-1-2.4-1-1.2 1-2.4 1-1.2-1-2.4-1zm8-13.5l4 4-1.1 1.1L11 6.7v6.8H9V6.7L6.1 9.6 5 8.5z" />
      </svg>
    ),
  },
  parking: {
    label: 'Free parking',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
        <path d="M6 3h6.5a4.5 4.5 0 010 9H9v6H6zm3 2.5v4h3.5a2 2 0 000-4z" />
      </svg>
    ),
  },
  breakfast: {
    label: 'Breakfast included',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
        <path d="M4 10h13.5a3.5 3.5 0 010 7H4zm0-6h2v4H4zm4.5 0h2v4h-2zM13 4h2v4h-2z" />
      </svg>
    ),
  },
  ac: {
    label: 'Air conditioning',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
        <path d="M3 8h18v2H3zm2 4h4l-2 2zm5 0h4v6h-2v-4h-2zm7 0h4l-2 2z" />
      </svg>
    ),
  },
  gym: {
    label: 'Fitness center',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
        <path d="M2 10h2v4H2zm3-2h2v8H5zm12 0h2v8h-2zm3 2h2v4h-2zM8 11h8v2H8z" />
      </svg>
    ),
  },
};
