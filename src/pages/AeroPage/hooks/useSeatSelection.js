import { useEffect, useMemo, useState } from "react";

const buildPassengers = (travellerData) =>
  travellerData.map((traveller, index) => ({
    id: index + 1,
    name: traveller.first ? `${traveller.first} ${traveller.last}` : `Adult ${index + 1}`,
    type: "Adult",
    seat: null,
  }));

const clearSelection = (seats) =>
  seats.map((seat) => ({ ...seat, selected: false, passengerId: null }));

// `seatList` — normalized real seats from useFlightSSR (id, row, column,
// category, occupied, price, ...), or [] while the SSR fetch hasn't
// resolved yet / isn't available for this flight.
const useSeatSelection = (travellerData = [], seatList = []) => {
  const [seats, setSeats] = useState(seatList);
  const [passengers, setPassengers] = useState(() => buildPassengers(travellerData));
  const [activePassengerId, setActivePassengerId] = useState(1);

  // Real seat data resolves after an async fetch, later than this hook's
  // first render — resync once it (or a fresh flight's map) lands.
  useEffect(() => {
    setSeats(clearSelection(seatList));
    setPassengers(buildPassengers(travellerData));
    setActivePassengerId(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- travellerData is only re-read when the seat map itself changes
  }, [seatList]);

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

  // Seat Selection
  const selectSeat = (seatId) => {
    const clickedSeat = seats.find((seat) => seat.id === seatId);

    if (!clickedSeat) return;

    if (clickedSeat.occupied) return;

    // Seat already belongs to another passenger
    if (
      clickedSeat.passengerId &&
      clickedSeat.passengerId !== activePassengerId
    ) {
      return;
    }

    // Remove previous seat of active passenger
    const previousSeat = seats.find(
      (seat) => seat.passengerId === activePassengerId
    );

    let updatedSeats = [...seats];

    if (previousSeat) {
      updatedSeats = updatedSeats.map((seat) =>
        seat.id === previousSeat.id
          ? {
              ...seat,
              selected: false,
              passengerId: null,
            }
          : seat
      );
    }

    // Clicking same seat again removes it
    if (
      previousSeat &&
      previousSeat.id === clickedSeat.id
    ) {
      setSeats(updatedSeats);

      setPassengers((prev) =>
        prev.map((passenger) =>
          passenger.id === activePassengerId
            ? {
                ...passenger,
                seat: null,
              }
            : passenger
        )
      );

      return;
    }

    // Assign new seat
    updatedSeats = updatedSeats.map((seat) =>
      seat.id === clickedSeat.id
        ? {
            ...seat,
            selected: true,
            passengerId: activePassengerId,
          }
        : seat
    );

    setSeats(updatedSeats);

    setPassengers((prev) =>
      prev.map((passenger) =>
        passenger.id === activePassengerId
          ? {
              ...passenger,
              seat: clickedSeat.id,
            }
          : passenger
      )
    );
  };

  // Remove seat manually
  const removeSeat = (passengerId) => {
    const passenger = passengers.find(
      (item) => item.id === passengerId
    );

    if (!passenger?.seat) return;

    setSeats((prev) =>
      prev.map((seat) =>
        seat.id === passenger.seat
          ? {
              ...seat,
              selected: false,
              passengerId: null,
            }
          : seat
      )
    );

    setPassengers((prev) =>
      prev.map((item) =>
        item.id === passengerId
          ? {
              ...item,
              seat: null,
            }
          : item
      )
    );
  };

  // Reset seat selections (keeps the real seat map, just clears picks)
  const resetSelection = () => {
    setSeats(clearSelection(seatList));

    setPassengers(buildPassengers(travellerData));

    setActivePassengerId(1);
  };

  // Selected Seats
  const selectedSeats = useMemo(() => {
    return seats.filter((seat) => seat.selected);
  }, [seats]);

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

  // Seats grouped by row
  const seatRows = useMemo(() => {
    const rows = {};

    seats.forEach((seat) => {
      if (!rows[seat.row]) rows[seat.row] = [];
      rows[seat.row].push(seat);
    });

    return rows;
  }, [seats]);

  return {
    seats,
    passengers,
    activePassenger,
    activePassengerId,
    seatRows,
    selectedSeats,
    totalAmount,
    gst,
    grandTotal,
    selectPassenger,
    selectSeat,
    removeSeat,
    resetSelection,
  };
};

export default useSeatSelection;
