import { useState, useEffect, useRef, useCallback, useMemo } from "react";

/**
 * Modern Custom Hook for responsive page-by-page carousel slider with smooth transitions.
 */
export function useOffersSlider(originalOffers, autoScrollInterval = 5000) {
  const [activeTab, setActiveTab] = useState("all");
  const [cardsPerView, setCardsPerView] = useState(() => getCardsPerView());

  function getCardsPerView() {
    const width = typeof window !== "undefined" ? window.innerWidth : 1200;
    if (width <= 580) return 1;  // Mobile: 1 card
    if (width <= 900) return 2;  // Small Tablet: 2 cards
    if (width <= 1200) return 3; // Tablet / Small Desktop: 3 cards
    return 4;                    // Desktop: 4 cards
  }

  // Update cardsPerView on window resize
  useEffect(() => {
    const handleResize = () => {
      setCardsPerView(getCardsPerView());
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Filter core offers based on selected category
  const filteredOffers = useMemo(() => {
    if (activeTab === "all") return originalOffers;
    return originalOffers.filter((offer) => offer.category === activeTab);
  }, [activeTab, originalOffers]);

  // Page-based index (0 to maxPageIndex)
  const maxPageIndex = useMemo(() => {
    if (filteredOffers.length === 0) return 0;
    return Math.max(0, Math.ceil(filteredOffers.length / cardsPerView) - 1);
  }, [filteredOffers.length, cardsPerView]);

  const [pageIndex, setPageIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Reset pageIndex to 0 when tab changes or items change
  useEffect(() => {
    setPageIndex(0);
  }, [activeTab, cardsPerView]);

  const handleNext = useCallback(() => {
    setPageIndex((prev) => (prev >= maxPageIndex ? 0 : prev + 1));
  }, [maxPageIndex]);

  const handlePrev = useCallback(() => {
    setPageIndex((prev) => (prev <= 0 ? maxPageIndex : prev - 1));
  }, [maxPageIndex]);

  // Autoplay functionality
  useEffect(() => {
    if (isPaused || maxPageIndex <= 0) return;

    const timer = setInterval(() => {
      handleNext();
    }, autoScrollInterval);

    return () => clearInterval(timer);
  }, [isPaused, maxPageIndex, handleNext, autoScrollInterval]);

  // Touch Swipe Gestures
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (diff > 40) handleNext();
    if (diff < -40) handlePrev();
  };

  return {
    activeTab,
    setActiveTab,
    pageIndex,
    setPageIndex,
    cardsPerView,
    maxPageIndex,
    totalPages: maxPageIndex + 1,
    filteredOffers,
    realOffersCount: filteredOffers.length,
    handleNext,
    handlePrev,
    setIsPaused,
    touchHandlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
  };
}

