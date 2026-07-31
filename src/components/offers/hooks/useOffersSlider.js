import { useState, useEffect, useRef, useCallback, useMemo } from "react";

/**
 * Production-grade infinite carousel hook.
 *
 * Architecture:
 *  - Track = [tail clones] + [real items] + [head clones]
 *  - Index starts at cloneOffset (first real item)
 *  - Navigation is gated by isAnimatingRef → rapid clicks cannot race
 *  - On transitionend we silently snap from clone → equivalent real index
 *  - Cards never disappear; the track always has content under the viewport
 */
export function useOffersSlider(originalOffers, autoScrollInterval = 4500) {
  const [activeTab, setActiveTab] = useState("all");

  const filteredOffers = useMemo(() => {
    if (activeTab === "all") return originalOffers;
    return originalOffers.filter((offer) => offer.category === activeTab);
  }, [activeTab, originalOffers]);

  const realCount = filteredOffers.length;

  // Enough clones to cover max visible cards (3 on desktop)
  const CLONE_COUNT = Math.min(3, Math.max(1, realCount));

  // [tail clones] + [real] + [head clones]
  const extendedOffers = useMemo(() => {
    if (realCount === 0) return [];
    if (realCount === 1) return filteredOffers;

    const headClones = filteredOffers.slice(0, CLONE_COUNT);
    const tailClones = filteredOffers.slice(-CLONE_COUNT);
    return [...tailClones, ...filteredOffers, ...headClones];
  }, [filteredOffers, realCount, CLONE_COUNT]);

  const [currentIndex, setCurrentIndex] = useState(CLONE_COUNT);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const isAnimatingRef = useRef(false);
  const snapTimeoutRef = useRef(null);
  // Keep latest index accessible inside stable callbacks
  const indexRef = useRef(currentIndex);
  indexRef.current = currentIndex;

  // Reset cleanly on category change
  useEffect(() => {
    isAnimatingRef.current = false;
    if (snapTimeoutRef.current) {
      clearTimeout(snapTimeoutRef.current);
      snapTimeoutRef.current = null;
    }
    setIsTransitioning(false);
    const start = realCount > 1 ? CLONE_COUNT : 0;
    setCurrentIndex(start);
    indexRef.current = start;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsTransitioning(true);
      });
    });
  }, [activeTab, realCount, CLONE_COUNT]);

  const goTo = useCallback(
    (nextIndex) => {
      if (realCount <= 1) return;
      // Reject while a transition is in progress – prevents race / empty track
      if (isAnimatingRef.current) return;

      isAnimatingRef.current = true;
      setIsTransitioning(true);
      setCurrentIndex(nextIndex);
      indexRef.current = nextIndex;
    },
    [realCount]
  );

  const handleNext = useCallback(() => {
    goTo(indexRef.current + 1);
  }, [goTo]);

  const handlePrev = useCallback(() => {
    goTo(indexRef.current - 1);
  }, [goTo]);

  /**
   * Called from onTransitionEnd (and a safety timeout).
   * If we landed on a clone region, disable transition, jump to the
   * equivalent real index, then re-enable transition on the next frame.
   */
  const onTransitionEnd = useCallback(() => {
    if (realCount <= 1) {
      isAnimatingRef.current = false;
      return;
    }

    const idx = indexRef.current;

    // Past the real items → into head clones
    if (idx >= realCount + CLONE_COUNT) {
      setIsTransitioning(false);
      const target = CLONE_COUNT + (idx - realCount - CLONE_COUNT);
      setCurrentIndex(target);
      indexRef.current = target;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsTransitioning(true);
          isAnimatingRef.current = false;
        });
      });
      return;
    }

    // Before the real items → into tail clones
    if (idx < CLONE_COUNT) {
      setIsTransitioning(false);
      const target = realCount + idx;
      setCurrentIndex(target);
      indexRef.current = target;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsTransitioning(true);
          isAnimatingRef.current = false;
        });
      });
      return;
    }

    // Landed on a real item
    isAnimatingRef.current = false;
  }, [realCount, CLONE_COUNT]);

  // Safety net if transitionend is missed
  useEffect(() => {
    if (!isAnimatingRef.current) return;

    if (snapTimeoutRef.current) clearTimeout(snapTimeoutRef.current);
    snapTimeoutRef.current = setTimeout(() => {
      onTransitionEnd();
    }, 700);

    return () => {
      if (snapTimeoutRef.current) clearTimeout(snapTimeoutRef.current);
    };
  }, [currentIndex, onTransitionEnd]);

  // Autoplay
  useEffect(() => {
    if (isPaused || realCount <= 1) return;

    const timer = setInterval(handleNext, autoScrollInterval);
    return () => clearInterval(timer);
  }, [isPaused, realCount, handleNext, autoScrollInterval]);

  // Swipe
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleTouchStart = useCallback((e) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = e.touches[0].clientX;
  }, []);

  const handleTouchMove = useCallback((e) => {
    touchEndX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(() => {
    const delta = touchStartX.current - touchEndX.current;
    if (delta > 50) handleNext();
    else if (delta < -50) handlePrev();
  }, [handleNext, handlePrev]);

  // Dot indicator index (always 0 … realCount-1)
  const normalizedIndex =
    realCount > 0
      ? ((currentIndex - CLONE_COUNT) % realCount + realCount) % realCount
      : 0;

  return {
    activeTab,
    setActiveTab,
    currentIndex,
    setCurrentIndex: (dotIdx) => {
      if (realCount <= 1) return;
      goTo(CLONE_COUNT + dotIdx);
    },
    isTransitioning,
    extendedOffers,
    realOffersCount: realCount,
    handleNext,
    handlePrev,
    setIsPaused,
    onTransitionEnd,
    normalizedIndex,
    touchHandlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
  };
}
