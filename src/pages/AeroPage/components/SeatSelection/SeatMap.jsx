import React from "react";
import "./SeatMap.css";
import Seat from "./Seat";

// `columns`/`aisleAfter` come straight from the backend's real seat map
// (aircraft-specific — 3-3, 2-3, 2-2, etc.), so the grid can't be a fixed
// A-F/6-column template anymore; it's built from however many columns this
// particular flight actually has, split at the real aisle position.
const SeatMap = ({ seatRows, columns, aisleAfter, onSeatClick }) => {
  const rows = Object.keys(seatRows).sort((a, b) => Number(a) - Number(b));
  const leftCols = columns.slice(0, aisleAfter + 1);
  const rightCols = columns.slice(aisleAfter + 1);
  const gridTemplateColumns = `3.4rem repeat(${leftCols.length}, 3.4rem) 4.2rem repeat(${rightCols.length}, 3.4rem)`;

  return (
    <div className="seat-map card">
      <div className="seat-map-header">
        <h2>Select Your Seat</h2>
        <span>Click an available seat to assign it to the selected passenger.</span>
      </div>

      <div className="seat-map-wrapper">
        <div className="aircraft">
          {/* Aircraft Nose */}
          <div className="aircraft-nose">
            <div className="cockpit-window left" />
            <div className="cockpit-window right" />
          </div>

          {/* Column Headers */}
          <div className="seat-header" style={{ gridTemplateColumns }}>
            <div className="row-number-placeholder" />
            {leftCols.map((col) => (
              <div className="seat-column" key={col}>
                {col}
              </div>
            ))}
            <div className="aisle-header">AISLE</div>
            {rightCols.map((col) => (
              <div className="seat-column" key={col}>
                {col}
              </div>
            ))}
          </div>

          {/* Seat Rows */}
          {rows.map((row) => {
            const seats = seatRows[row];
            const bySeatColumn = (col) => seats.find((s) => s.column === col);
            // Real exit-row banner — driven by the actual seat category on
            // this row, not a fixed row number tuned for the old mock cabin.
            const isExitRow = seats.some((s) => s.category === "exit");

            return (
              <React.Fragment key={row}>
                {isExitRow && <div className="exit-row-banner">EXIT ROW</div>}

                <div className="seat-row" style={{ gridTemplateColumns }}>
                  <div className="row-number">{row}</div>

                  {leftCols.map((col) => {
                    const seat = bySeatColumn(col);
                    return seat ? (
                      <Seat key={seat.id} seat={seat} onClick={onSeatClick} />
                    ) : (
                      <div className="seat-gap" key={col} />
                    );
                  })}

                  <div className="aisle-space" />

                  {rightCols.map((col) => {
                    const seat = bySeatColumn(col);
                    return seat ? (
                      <Seat key={seat.id} seat={seat} onClick={onSeatClick} />
                    ) : (
                      <div className="seat-gap" key={col} />
                    );
                  })}
                </div>
              </React.Fragment>
            );
          })}

          {/* Aircraft Tail */}
          <div className="aircraft-tail" />
        </div>
      </div>
    </div>
  );
};

export default SeatMap;
