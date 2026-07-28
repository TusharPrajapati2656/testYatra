import { useState, useEffect, useRef, useCallback, useMemo } from "react";

/**
 * Advanced Custom Hook handling infinite looping via cloned boundary elements.
 */
export function useOffersSlider(originalOffers, autoScrollInterval = 4500) {
  const [activeTab, setActiveTab] = useState("all");
  
  // Filter core offers based on selected category
  const filteredOffers = useMemo(() => {
    if (activeTab === "all") return originalOffers;
    return originalOffers.filter((offer) => offer.category === activeTab);
  }, [activeTab, originalOffers]);

  // We determine how many cards are visible simultaneously to know how many to clone.
  // Defaulting to 3 clones covering the maximum desktop layout requirement.
  const clonesCount = 3;

  // Build the extended list: Original Array + Cloned copies of the first few items
  const extendedOffers = useMemo(() => {
    if (filteredOffers.length === 0) return [];
    const clones = filteredOffers.slice(0, clonesCount);
    return [...filteredOffers, ...clones];
  }, [filteredOffers]);

  // Start index at 0 (the real first card)
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const timeoutRef = useRef(null);

  // Safely reset positions if the filtering categories update
  useEffect(() => {
    setCurrentIndex(0);
    setIsTransitioning(true);
  }, [activeTab]);

  const handleNext = useCallback(() => {
    if (filteredOffers.length <= 1) return;
    
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev + 1);
  }, [filteredOffers.length]);

  // Lets pagination dots jump straight to a real (non-clone) offer index.
  const goToIndex = useCallback((index) => {
    setIsTransitioning(true);
    setCurrentIndex(index);
  }, []);

  const handlePrev = useCallback(() => {
    if (filteredOffers.length <= 1) return;

    setIsTransitioning(true);
    setCurrentIndex((prev) => {
      // If at the start, instantly jump out to the virtual end clone position
      if (prev === 0) {
        setIsTransitioning(false);
        return filteredOffers.length;
      }
      return prev - 1;
    });
  }, [filteredOffers.length]);

  // Watch index adjustments to silently snap back when hitting clone limits
  useEffect(() => {
    if (filteredOffers.length === 0) return;

    // When sliding past the last real card onto the cloned cards group:
    if (currentIndex >= filteredOffers.length) {
      timeoutRef.current = setTimeout(() => {
        setIsTransitioning(false); // Turn off CSS transitions smoothly
        setCurrentIndex(0);        // Instantly jump position back to index 0
      }, 600); // Matches the 0.6s CSS transition speed
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [currentIndex, filteredOffers.length]);

  // Standard Autoplay loop hooks
  useEffect(() => {
    if (isPaused || filteredOffers.length <= 1) return;

    const timer = setInterval(() => {
      handleNext();
    }, autoScrollInterval);

    return () => clearInterval(timer);
  }, [isPaused, filteredOffers.length, handleNext, autoScrollInterval]);

  // Swipe Gestures
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchMove = (e) => { touchEndX.current = e.touches[0].clientX; };
  const handleTouchEnd = () => {
    if (touchStartX.current - touchEndX.current > 50) handleNext();
    if (touchStartX.current - touchEndX.current < -50) handlePrev();
  };

  return {
    activeTab,
    setActiveTab,
    currentIndex,
    isTransitioning,
    extendedOffers,
    realOffersCount: filteredOffers.length,
    handleNext,
    handlePrev,
    goToIndex,
    setIsPaused,
    touchHandlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
  };
}