import React from "react";
import "./Seat.css";
import { FaCrown, FaDoorOpen, FaCheck, FaTimes } from "react-icons/fa";

// `seat.category` only ever comes back as 'exit' | 'premium' | 'standard'
// from the backend (see travel_backend/app/api/flights/ssr/route.ts) — no
// "extraLegroom" tier actually exists in the real data.
const Seat = ({ seat, onClick }) => {
  const getSeatClass = () => {
    let classes = "seat";

    if (seat.occupied) {
      classes += " occupied";
    } else if (seat.selected) {
      classes += " selected";
    } else {
      classes += " available";
    }

    if (seat.category === "premium") classes += " premium";
    if (seat.category === "exit") classes += " exit";

    return classes;
  };

  const getCategoryIcon = () => {
    if (seat.category === "premium") return <FaCrown />;
    if (seat.category === "exit") return <FaDoorOpen />;
    return null;
  };

  return (
    <button
      type="button"
      disabled={seat.occupied}
      className={getSeatClass()}
      onClick={() => onClick(seat.id)}
      aria-label={`Seat ${seat.id}`}
      title={`${seat.id} • ₹${seat.price}`}
    >
      {seat.occupied ? (
        <FaTimes className="seat-occupied-icon" />
      ) : seat.selected ? (
        <FaCheck className="seat-selected-icon" />
      ) : (
        <span className="seat-id-stack">
          <span className="seat-id">{seat.column}</span>
          <span className="seat-inline-price">₹{seat.price}</span>
        </span>
      )}

      {/* Passenger Badge */}
      {seat.selected && (
        <div className="passenger-badge">{seat.passengerId}</div>
      )}

      {/* Premium / Exit */}
      {!seat.occupied && !seat.selected && seat.category !== "standard" && (
        <div className="seat-category-icon">{getCategoryIcon()}</div>
      )}
    </button>
  );
};

export default Seat;
