import { useCallback, useMemo, useState } from 'react';

/**
 * useHotelCard.js
 * -----------------------------------------------------------------------
 * Encapsulates all derived state and interaction logic for a single hotel
 * card: price/discount formatting, rating-tier styling, review label,
 * urgency (rooms-left) messaging, wishlist toggle, and the async
 * "View deal" navigation/booking lifecycle.
 *
 * Kept out of HotelCard.jsx so the component stays purely presentational,
 * easy to unit test, and reusable across surfaces (grid, list, map view).
 *
 * @param {object} hotel - hotel record, see HotelCard.propTypes for the shape
 * @param {object} [options]
 * @param {(hotel: object) => Promise<void>} [options.onSelect] - async handler for "View deal"
 */

const RATING_TIERS = [
  { min: 4.5, tone: 'excellent' },
  { min: 4.0, tone: 'great' },
  { min: 3.0, tone: 'good' },
  { min: 0, tone: 'fair' },
];

export function useHotelCard(hotel, { onSelect } = {}) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectState, setSelectState] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [error, setError] = useState(null);

  const formattedPrice = useMemo(() => {
    if (!hotel?.pricePerNight) return '—';
    return `${hotel.pricePerNight.currency}${hotel.pricePerNight.amount.toLocaleString('en-IN')}`;
  }, [hotel?.pricePerNight]);

  const formattedOriginalPrice = useMemo(() => {
    if (!hotel?.originalPricePerNight) return null;
    return `${hotel.originalPricePerNight.currency}${hotel.originalPricePerNight.amount.toLocaleString('en-IN')}`;
  }, [hotel?.originalPricePerNight]);

  const discountPercent = useMemo(() => {
    if (!hotel?.originalPricePerNight?.amount || !hotel?.pricePerNight?.amount) return null;
    const raw =
      ((hotel.originalPricePerNight.amount - hotel.pricePerNight.amount) /
        hotel.originalPricePerNight.amount) *
      100;
    return Math.round(raw);
  }, [hotel?.originalPricePerNight, hotel?.pricePerNight]);

  const ratingTone = useMemo(() => {
    const rating = hotel?.rating ?? 0;
    return RATING_TIERS.find((tier) => rating >= tier.min)?.tone ?? 'fair';
  }, [hotel?.rating]);

  const reviewSummary = useMemo(() => {
    if (!hotel?.reviewCount) return 'No reviews yet';
    return `${hotel.reviewCount.toLocaleString('en-IN')} reviews`;
  }, [hotel?.reviewCount]);

  const distanceLabel = useMemo(() => {
    if (hotel?.distanceFromCenter == null) return null;
    return `${hotel.distanceFromCenter} km from center`;
  }, [hotel?.distanceFromCenter]);

  const urgencyLabel = useMemo(() => {
    if (hotel?.roomsLeft == null) return null;
    if (hotel.roomsLeft <= 3) return `Only ${hotel.roomsLeft} room${hotel.roomsLeft === 1 ? '' : 's'} left`;
    return null;
  }, [hotel?.roomsLeft]);

  const toggleWishlist = useCallback(() => {
    setIsWishlisted((prev) => !prev);
  }, []);

  const handleSelect = useCallback(async () => {
    if (selectState === 'loading') return;

    setSelectState('loading');
    setError(null);

    try {
      if (onSelect) {
        await onSelect(hotel);
      }
      setSelectState('success');
    } catch (err) {
      setSelectState('error');
      setError(err instanceof Error ? err.message : 'Could not load this deal. Please try again.');
    }
  }, [hotel, onSelect, selectState]);

  return {
    formattedPrice,
    formattedOriginalPrice,
    discountPercent,
    ratingTone,
    reviewSummary,
    distanceLabel,
    urgencyLabel,
    isWishlisted,
    toggleWishlist,
    selectState,
    error,
    handleSelect,
  };
}
