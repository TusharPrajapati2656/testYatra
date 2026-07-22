import { useCallback, useMemo, useState } from 'react';

/**
 * useCabCard.js
 * -----------------------------------------------------------------------
 * Encapsulates all derived state and interaction logic for a single cab
 * booking card: fare/eta formatting, star-rating computation, favorite
 * toggle, and the async booking lifecycle (idle -> loading -> success/error).
 *
 * Keeping this out of CabCard.jsx keeps the component purely presentational,
 * easy to unit test, and reusable across surfaces (grid, list, modal).
 *
 * @param {object} cab - cab record, see CabCard.propTypes for the shape
 * @param {object} [options]
 * @param {(cab: object) => Promise<void>} [options.onBook] - async booking handler (API call)
 */

const AVAILABILITY_META = {
  available: { label: 'Available now', tone: 'success' },
  limited: { label: 'Few cabs left', tone: 'warning' },
  unavailable: { label: 'Fully booked', tone: 'danger' },
};

const DEFAULT_AVAILABILITY = AVAILABILITY_META.unavailable;

export function useCabCard(cab, { onBook } = {}) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [bookingState, setBookingState] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [error, setError] = useState(null);

  const formattedFare = useMemo(() => {
    if (!cab?.fare) return '—';
    return `${cab.fare.currency}${cab.fare.amount.toLocaleString('en-IN')}`;
  }, [cab?.fare]);

  const etaLabel = useMemo(() => {
    if (cab?.etaMinutes == null) return '—';
    return cab.etaMinutes <= 1 ? '1 min away' : `${cab.etaMinutes} min away`;
  }, [cab?.etaMinutes]);

  const ratingStars = useMemo(() => {
    const rating = cab?.rating ?? 0;
    return Array.from({ length: 5 }, (_, index) => index < Math.round(rating));
  }, [cab?.rating]);

  const availability = useMemo(
    () => AVAILABILITY_META[cab?.availability] ?? DEFAULT_AVAILABILITY,
    [cab?.availability]
  );

  const isBookable = cab?.availability !== 'unavailable';

  const toggleFavorite = useCallback(() => {
    setIsFavorite((prev) => !prev);
  }, []);

  const handleBook = useCallback(async () => {
    if (!isBookable || bookingState === 'loading') return;

    setBookingState('loading');
    setError(null);

    try {
      if (onBook) {
        await onBook(cab);
      }
      setBookingState('success');
    } catch (err) {
      setBookingState('error');
      setError(err instanceof Error ? err.message : 'Booking failed. Please try again.');
    }
  }, [cab, onBook, isBookable, bookingState]);

  return {
    formattedFare,
    etaLabel,
    ratingStars,
    availability,
    isFavorite,
    toggleFavorite,
    bookingState,
    error,
    handleBook,
    isBookable,
  };
}
