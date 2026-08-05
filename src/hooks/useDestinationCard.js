import { useCallback, useMemo, useState } from 'react';
import { isWishlisted as saved, toggleWishlistItem } from "../utils/wishlist";

/**
 * useDestinationCard.js
 * -----------------------------------------------------------------------
 * Encapsulates all derived state and interaction logic for a single flight
 * destination card: fare formatting, stops/route labeling, discount math,
 * wishlist toggle, and the async "Explore flights" navigation lifecycle.
 *
 * Kept out of DestinationCard.jsx so the component stays purely
 * presentational, easy to unit test, and reusable across surfaces
 * (grid, carousel, search results).
 *
 * @param {object} destination - see DestinationCard.propTypes for the shape
 * @param {object} [options]
 * @param {(destination: object) => Promise<void>} [options.onExplore] - async handler for "Explore flights"
 */

export function useDestinationCard(destination, { onExplore } = {}) {
  const [isWishlisted, setIsWishlisted] = useState(() => saved(`destination-${destination.id}`));
  const [exploreState, setExploreState] = useState('idle'); // 'idle' | 'loading' | 'error'
  const [error, setError] = useState(null);

  const formattedFare = useMemo(() => {
    if (!destination?.startingFare) return '—';
    return `${destination.startingFare.currency}${destination.startingFare.amount.toLocaleString('en-IN')}`;
  }, [destination]);

  const stopsLabel = useMemo(() => {
    if (destination?.stops == null) return '—';
    if (destination.stops === 0) return 'Nonstop';
    return destination.stops === 1 ? '1 stop' : `${destination.stops} stops`;
  }, [destination]);

  const hasDiscount = destination?.discountPercent != null;

  const toggleWishlist = useCallback(() => {
    setIsWishlisted(toggleWishlistItem({ id: `destination-${destination.id}`, type: "Flight", title: destination.city, subtitle: `${destination.originCode} → ${destination.destinationCode} · ${destination.country}`, image: destination.image, price: formattedFare }));
  }, [destination, formattedFare]);

  const handleExplore = useCallback(async () => {
    if (exploreState === 'loading') return;

    setExploreState('loading');
    setError(null);

    try {
      if (onExplore) {
        await onExplore(destination);
      }
      setExploreState('idle');
    } catch (err) {
      setExploreState('error');
      setError(err instanceof Error ? err.message : 'Could not load flights. Please try again.');
    }
  }, [destination, onExplore, exploreState]);

  return {
    formattedFare,
    stopsLabel,
    hasDiscount,
    isWishlisted,
    toggleWishlist,
    exploreState,
    error,
    handleExplore,
  };
}
