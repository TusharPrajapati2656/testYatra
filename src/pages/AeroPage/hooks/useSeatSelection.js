import { useEffect, useMemo, useState } from "react";

// `segmentSeatLists` may already carry `selected`/`passengerId` on some
// seats — SeatSelect.jsx pre-marks them from a prior visit's saved
// selection (e.g. coming back from Payment) via normalizeSeatList. This
// reads that back into each passenger's own seatsBySegment map instead of
// starting everyone blank.
const buildPassengers = (travellerData, segmentSeatLists = []) =>
  travellerData.map((traveller, index) => {
    const passengerId = index + 1;
    const seatsBySegment = {};
    segmentSeatLists.forEach((segSeats, segIndex) => {
      const seat = segSeats.find((s) => s.selected && s.passengerId === passengerId);
      if (seat) seatsBySegment[segIndex] = seat.id;
    });
    return {
      id: passengerId,
      name: traveller.first
        ? `${traveller.first} ${traveller.last}`
        : `${traveller.paxType || "Adult"} ${index + 1}`,
      type: traveller.paxType || "Adult",
      // One seat pick per flight leg (segment) — a connecting flight needs a
      // separate seat chosen on each physical aircraft, not just one overall.
      seatsBySegment,
    };
  });

const clearSelection = (seats) =>
  seats.map((seat) => ({ ...seat, selected: false, passengerId: null }));

// `segmentSeatLists` — one normalized seat list (from useFlightSSR's
// segments, via normalizeSeatList) per physical flight leg: index 0 is the
// departure leg, index 1+ are the legs after each stop. A non-stop flight
// just has a single-entry array, so everything below collapses back to the
// old single-segment behaviour.
const useSeatSelection = (travellerData = [], segmentSeatLists = []) => {
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(0);
  // Trusts whatever selected/passengerId flags segmentSeatLists already
  // carries (a genuinely fresh flight has none set, a restored one does) —
  // no clearSelection() here, that's reserved for the explicit Reset button.
  const [seatsBySegment, setSeatsBySegment] = useState(segmentSeatLists);
  const [passengers, setPassengers] = useState(() =>
    buildPassengers(travellerData, segmentSeatLists),
  );
  const [activePassengerId, setActivePassengerId] = useState(1);

  // Real seat data resolves after an async fetch, later than this hook's
  // first render — resync once it (or a fresh flight's map) lands.
  useEffect(() => {
    setSeatsBySegment(segmentSeatLists);
    setPassengers(buildPassengers(travellerData, segmentSeatLists));
    setActivePassengerId(1);
    setActiveSegmentIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- travellerData is only re-read when the seat map itself changes
  }, [segmentSeatLists]);

  const activeSeats = seatsBySegment[activeSegmentIndex] || [];

  // Active Passenger
  const activePassenger = useMemo(() => {
    return passengers.find(
      (passenger) => passenger.id === activePassengerId
    );
  }, [passengers, activePassengerId]);

  // Change Active Passenger
  const selectPassenger = (id) => {
    setActivePassengerId(id);
  };

  // Seat Selection — always applies to the currently active leg/segment
  const selectSeat = (seatId) => {
    const segIndex = activeSegmentIndex;
    const segSeats = seatsBySegment[segIndex] || [];
    const clickedSeat = segSeats.find((seat) => seat.id === seatId);

    if (!clickedSeat) return;

    if (clickedSeat.occupied) return;

    // Seat already belongs to another passenger on this leg
    if (
      clickedSeat.passengerId &&
      clickedSeat.passengerId !== activePassengerId
    ) {
      return;
    }

    // Remove previous seat this passenger held on this leg
    const previousSeat = segSeats.find(
      (seat) => seat.passengerId === activePassengerId
    );

    let updatedSegSeats = segSeats;

    if (previousSeat) {
      updatedSegSeats = updatedSegSeats.map((seat) =>
        seat.id === previousSeat.id
          ? { ...seat, selected: false, passengerId: null }
          : seat
      );
    }

    // Clicking same seat again removes it
    const deselecting = previousSeat && previousSeat.id === clickedSeat.id;

    if (!deselecting) {
      updatedSegSeats = updatedSegSeats.map((seat) =>
        seat.id === clickedSeat.id
          ? { ...seat, selected: true, passengerId: activePassengerId }
          : seat
      );
    }

    setSeatsBySegment((prev) =>
      prev.map((seats, i) => (i === segIndex ? updatedSegSeats : seats))
    );

    setPassengers((prev) =>
      prev.map((passenger) =>
        passenger.id === activePassengerId
          ? {
              ...passenger,
              seatsBySegment: {
                ...passenger.seatsBySegment,
                [segIndex]: deselecting ? null : clickedSeat.id,
              },
            }
          : passenger
      )
    );
  };

  // Remove seat manually — on the currently active leg
  const removeSeat = (passengerId) => {
    const segIndex = activeSegmentIndex;
    const passenger = passengers.find((item) => item.id === passengerId);
    const seatId = passenger?.seatsBySegment?.[segIndex];

    if (!seatId) return;

    setSeatsBySegment((prev) =>
      prev.map((seats, i) =>
        i === segIndex
          ? seats.map((seat) =>
              seat.id === seatId
                ? { ...seat, selected: false, passengerId: null }
                : seat
            )
          : seats
      )
    );

    setPassengers((prev) =>
      prev.map((item) =>
        item.id === passengerId
          ? { ...item, seatsBySegment: { ...item.seatsBySegment, [segIndex]: null } }
          : item
      )
    );
  };

  // Reset seat selections on every leg (keeps the real seat maps, just clears picks)
  const resetSelection = () => {
    const cleared = segmentSeatLists.map(clearSelection);
    setSeatsBySegment(cleared);
    setPassengers(buildPassengers(travellerData, cleared));
    setActivePassengerId(1);
    setActiveSegmentIndex(0);
  };

  // Passengers as seen from the active leg — `seat` reflects this leg's pick
  // only, which is what PassengerList/Seat (badge) render.
  const passengersForActiveSegment = useMemo(
    () =>
      passengers.map((passenger) => ({
        ...passenger,
        seat: passenger.seatsBySegment[activeSegmentIndex] ?? null,
      })),
    [passengers, activeSegmentIndex]
  );

  // Selected seats across every leg — this is what pricing and the final
  // booking payload (flat seatDynamic array) need, not just the active tab.
  // Tagged with the segment it came from: different physical aircraft can
  // reuse the same seat code (e.g. "3E" on both the departure leg and the
  // leg after a stop), so restoring a saved selection has to know which
  // segment each pick belongs to, not just match on code.
  const selectedSeats = useMemo(
    () =>
      seatsBySegment.flatMap((segSeats, segIndex) =>
        segSeats
          .filter((seat) => seat.selected)
          .map((seat) => ({ ...seat, segmentIndex: segIndex })),
      ),
    [seatsBySegment]
  );

  // Total Price
  const totalAmount = useMemo(() => {
    return selectedSeats.reduce(
      (sum, seat) => sum + seat.price,
      0
    );
  }, [selectedSeats]);

  // GST
  const gst = useMemo(() => {
    return Math.round(totalAmount * 0.18);
  }, [totalAmount]);

  // Grand Total
  const grandTotal = useMemo(() => {
    return totalAmount + gst;
  }, [totalAmount, gst]);

  // Active leg's seats grouped by row, for <SeatMap>
  const seatRows = useMemo(() => {
    const rows = {};

    activeSeats.forEach((seat) => {
      if (!rows[seat.row]) rows[seat.row] = [];
      rows[seat.row].push(seat);
    });

    return rows;
  }, [activeSeats]);

  // A leg with no real seat map (empty list) has nothing to require; a leg
  // that does needs every passenger seated before the whole selection counts
  // as complete.
  const segmentCompletion = useMemo(
    () =>
      seatsBySegment.map((segSeats) => {
        if (!segSeats.length) return true;
        return segSeats.filter((seat) => seat.selected).length === passengers.length;
      }),
    [seatsBySegment, passengers.length]
  );

  const isSeatSelectionComplete = segmentCompletion.every(Boolean);

  return {
    seats: activeSeats,
    passengers: passengersForActiveSegment,
    activePassenger,
    activePassengerId,
    seatRows,
    selectedSeats,
    totalAmount,
    gst,
    grandTotal,
    activeSegmentIndex,
    setActiveSegmentIndex,
    segmentCompletion,
    isSeatSelectionComplete,
    selectPassenger,
    selectSeat,
    removeSeat,
    resetSelection,
  };
};

export default useSeatSelection;
