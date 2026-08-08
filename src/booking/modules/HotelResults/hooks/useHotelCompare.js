import { useState, useCallback, useMemo } from "react";

const MAX_COMPARE = 5;

/**
 * Manages hotel comparison selection (max 5).
 * Stores hotel references from the normalized list — no duplicate state.
 */
export function useHotelCompare({ max = MAX_COMPARE } = {}) {
  const [selected, setSelected] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [limitReached, setLimitReached] = useState(false);

  const selectedIds = useMemo(
    () => new Set(selected.map((h) => h.id)),
    [selected]
  );

  const isSelected = useCallback(
    (id) => selectedIds.has(id),
    [selectedIds]
  );

  const toggle = useCallback(
    (hotel) => {
      setSelected((prev) => {
        const exists = prev.some((h) => h.id === hotel.id);
        if (exists) {
          setLimitReached(false);
          return prev.filter((h) => h.id !== hotel.id);
        }
        if (prev.length >= max) {
          setLimitReached(true);
          return prev;
        }
        setLimitReached(false);
        return [...prev, hotel];
      });
    },
    [max]
  );

  const remove = useCallback((hotelId) => {
    setSelected((prev) => prev.filter((h) => h.id !== hotelId));
    setLimitReached(false);
  }, []);

  const clear = useCallback(() => {
    setSelected([]);
    setLimitReached(false);
    setIsModalOpen(false);
  }, []);

  const canCompare = selected.length >= 2;
  const isFull = selected.length >= max;

  const openModal = useCallback(() => {
    if (selected.length >= 2) {
      setIsModalOpen(true);
      setLimitReached(false);
    }
  }, [selected.length]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  return {
    selected,
    selectedIds,
    isSelected,
    toggle,
    remove,
    clear,
    canCompare,
    isFull,
    count: selected.length,
    max,
    limitReached,
    isModalOpen,
    openModal,
    closeModal,
  };
}

export default useHotelCompare;
