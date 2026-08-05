import { useState, useEffect, useRef, useCallback, useMemo } from "react";

/**
 * Finite, responsive offers carousel.
 * - 3 / 2 / 1 cards per view (desktop / tablet / mobile)
 * - Chevron, drag, touch, wheel
 * - Bounds-disabled prev/next
 * - Bidirectional autoplay
 *
 * Transform math:
 *   track width  = (totalItems / cardsPerView) * 100% of wrapper
 *   slide basis  = 100 / totalItems % of track  → equals 100/cardsPerView % of wrapper
 *   translateX   = -(currentIndex / totalItems) * 100 % of track  → one card step
 */
export function useOffersSlider(originalOffers, autoScrollInterval = 3500) {
  const [activeTab, setActiveTab] = useState("all");
  const [cardsPerView, setCardsPerView] = useState(3);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const directionRef = useRef("next");
  const startXRef = useRef(0);
  const dragOffsetRef = useRef(0);
  const isPointerDownRef = useRef(false);
  const lastWheelTimeRef = useRef(0);
  const trackRef = useRef(null);

  const filteredOffers = useMemo(() => {
    if (activeTab === "all") return originalOffers;
    return originalOffers.filter((offer) => offer.category === activeTab);
  }, [activeTab, originalOffers]);

  const totalItems = filteredOffers.length;

  const updateCardsPerView = useCallback(() => {
    const width = window.innerWidth;
    if (width <= 600) setCardsPerView(1);
    else if (width <= 992) setCardsPerView(2);
    else setCardsPerView(3);
  }, []);

  useEffect(() => {
    updateCardsPerView();
    window.addEventListener("resize", updateCardsPerView);
    return () => window.removeEventListener("resize", updateCardsPerView);
  }, [updateCardsPerView]);

  const maxIndex = useMemo(
    () => Math.max(0, totalItems - cardsPerView),
    [totalItems, cardsPerView],
  );

  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex, activeTab]);

  const handleTabChange = useCallback((tabId) => {
    setActiveTab(tabId);
    setCurrentIndex(0);
    setDragOffset(0);
    dragOffsetRef.current = 0;
  }, []);

  const isPrevDisabled = currentIndex <= 0;
  const isNextDisabled = currentIndex >= maxIndex;

  const handlePrev = useCallback(() => {
    directionRef.current = "prev";
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    directionRef.current = "next";
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  }, [maxIndex]);

  useEffect(() => {
    if (isPaused || maxIndex <= 0 || isDragging) return undefined;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => {
        if (directionRef.current === "next") {
          if (prev >= maxIndex) {
            directionRef.current = "prev";
            return Math.max(0, prev - 1);
          }
          return prev + 1;
        }
        if (prev <= 0) {
          directionRef.current = "next";
          return Math.min(maxIndex, prev + 1);
        }
        return prev - 1;
      });
    }, autoScrollInterval);

    return () => clearInterval(timer);
  }, [isPaused, maxIndex, isDragging, autoScrollInterval]);

  const handleDragStart = useCallback((clientX) => {
    startXRef.current = clientX;
    isPointerDownRef.current = true;
    dragOffsetRef.current = 0;
    setIsDragging(true);
    setDragOffset(0);
  }, []);

  const handleDragMove = useCallback((clientX) => {
    if (!isPointerDownRef.current) return;
    const deltaX = clientX - startXRef.current;
    dragOffsetRef.current = deltaX;
    setDragOffset(deltaX);
  }, []);

  const handleDragEnd = useCallback(() => {
    if (!isPointerDownRef.current) return;
    isPointerDownRef.current = false;
    setIsDragging(false);

    const offset = dragOffsetRef.current;
    const threshold = 40;

    if (offset < -threshold && currentIndex < maxIndex) {
      handleNext();
    } else if (offset > threshold && currentIndex > 0) {
      handlePrev();
    }

    dragOffsetRef.current = 0;
    setDragOffset(0);
  }, [currentIndex, maxIndex, handleNext, handlePrev]);

  const handleWheel = useCallback(
    (e) => {
      const now = Date.now();
      if (now - lastWheelTimeRef.current < 350) return;

      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;

      if (Math.abs(delta) < 20) return;

      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
      }

      lastWheelTimeRef.current = now;
      if (delta > 0 && currentIndex < maxIndex) handleNext();
      else if (delta < 0 && currentIndex > 0) handlePrev();
    },
    [currentIndex, maxIndex, handleNext, handlePrev],
  );

  const slideFlexBasis =
    totalItems > 0 ? `${100 / totalItems}%` : "100%";
  const baseTranslateX =
    totalItems > 0 ? -((currentIndex * 100) / totalItems) : 0;
  const trackWidthPercent =
    totalItems > 0 ? (totalItems / cardsPerView) * 100 : 100;

  return {
    activeTab,
    setActiveTab: handleTabChange,
    filteredOffers,
    totalItems,
    cardsPerView,
    currentIndex,
    setCurrentIndex: (idx) =>
      setCurrentIndex(Math.min(Math.max(0, idx), maxIndex)),
    maxIndex,
    isPrevDisabled,
    isNextDisabled,
    handlePrev,
    handleNext,
    setIsPaused,
    baseTranslateX,
    dragOffset,
    isDragging,
    slideFlexBasis,
    trackWidthPercent,
    trackRef,
    sliderHandlers: {
      onMouseDown: (e) => {
        if (e.button !== 0) return;
        handleDragStart(e.clientX);
      },
      onMouseMove: (e) => handleDragMove(e.clientX),
      onMouseUp: handleDragEnd,
      onMouseLeave: handleDragEnd,
      onTouchStart: (e) => handleDragStart(e.touches[0].clientX),
      onTouchMove: (e) => handleDragMove(e.touches[0].clientX),
      onTouchEnd: handleDragEnd,
      onWheel: handleWheel,
    },
  };
}
