import { useRef } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import "./HotelTicket.css";
import { money, dateLabel } from "../../shared/bookingData";

// Real per-room/hotel fields derived into short badges — no fabricated
// amenities list (the real Hotel object's `amenities` array is always empty).
function realFeatureTags(hotel, room) {
  const tags = [];
  if (hotel?.category) tags.push(hotel.category);
  if (room?.mealType) tags.push(room.mealType);
  if (room?.isRefundable) tags.push("Free Cancellation");
  return tags;
}

export default function HotelTicket({
  search,
  booking,
  guest,
  contact,
  confirmation,
}) {
  const navigate = useNavigate();
  const pdfRef = useRef(null);

  const downloadPDF = async () => {
    if (!pdfRef.current) return;

    const canvas = await html2canvas(pdfRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const pdfWidth = 210;

    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

    pdf.save(`Hotel-${confirmation.pnr}.pdf`);
  };

  if (!booking.hotel || !confirmation) {
    return <Navigate to="/hotel-search-results" replace />;
  }

  return (
    <div className="ticket-page">
      {/* =========================
          Top Action Bar
      ========================== */}

      <section className="ticket-toolbar sb-no-print">
        <div className="ticket-success">
          <div className="success-icon">
            <i className="bi bi-check-circle-fill" />
          </div>

          <div>
            <h1>Hotel Booking Successfully Completed!</h1>
          </div>
        </div>

        <div className="ticket-toolbar-buttons">
          <button className="btn-primary" onClick={downloadPDF}>
            <i className="bi bi-printer" />
            Print Voucher / Save PDF
          </button>

          <button className="btn-outline" onClick={() => navigate("/")}>
            <i className="bi bi-house-door" />
            Back to Home
          </button>
        </div>
      </section>

      {/* ===========================
            Ticket Card
      ============================ */}

      <main ref={pdfRef} className="ticket-card">
        {/* =====================
            Header
        ====================== */}

        <section className="hotel-header">
          <div className="hotel-left">
            <div className="hotel-image">
              <img src={booking.hotel.imageUrl} alt={booking.hotel.name} />
            </div>

            <div className="hotel-content">
              <h2>{booking.hotel.name}</h2>

              <div className="hotel-location">
                <i className="bi bi-geo-alt" />
                {booking.hotel.location}
              </div>

              <div className="hotel-tags">
                {booking.hotel.starRating > 0 && (
                  <span className="tag-yellow">
                    ⭐ {booking.hotel.starRating} Star Hotel
                  </span>
                )}

                {booking.hotel.rating > 0 && (
                  <span className="tag-blue">
                    Rating {booking.hotel.rating}/5
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="hotel-right">
            <div className="booking-ref">
              Booking Ref.
              <strong>{confirmation.pnr}</strong>
            </div>

            <div className="status-confirmed">
              <i className="bi bi-check-circle-fill" />
              CONFIRMED
            </div>
          </div>
        </section>

        {/* ====================
            Guest Card
        ===================== */}

        <section className="guest-card">
          <div className="guest-heading">
            <div className="guest-icon">
              <i className="bi bi-person" />
            </div>

            <h3>Guest Information</h3>
          </div>

          <div className="guest-row">
            <strong>
              {guest.title || "Mr"} {guest.first || "Guest"}{" "}
              {guest.last || "Traveller"}
            </strong>

            <div className="guest-contact">
              <span>
                <i className="bi bi-telephone" />

                {contact.phone || "9999999999"}
              </span>

              <span>
                <i className="bi bi-envelope" />

                {contact.email || "guest@yatrab2b.com"}
              </span>
            </div>
          </div>
        </section>

        {/* ===========================
              Statistics Cards
        ============================ */}

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <i className="bi bi-calendar-week" />
            </div>

            <div>
              <small>Stay Duration</small>

              <h4>
                {booking.nights} night
                {booking.nights > 1 ? "s" : ""}
              </h4>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <i className="bi bi-door-open" />
            </div>

            <div>
              <small>Rooms</small>

              <h4>
                {search.rooms} room
                {search.rooms > 1 ? "s" : ""}
              </h4>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <i className="bi bi-wallet2" />
            </div>

            <div>
              <small>Amount Paid</small>

              <h4>{money(confirmation.total)}</h4>
            </div>
          </div>
        </section>
        {/* ==========================
            Stay Information
        =========================== */}

        <section className="stay-card">
          <div className="stay-top">
            <div className="stay-badge">
              {booking.hotel.starRating > 0 ? `⭐ ${booking.hotel.starRating} Star` : "Hotel"}
              {booking.hotel.rating > 0 ? ` • Rating ${booking.hotel.rating}` : ""}
            </div>

            <div className="stay-check">Check-in/check-out times as per hotel policy</div>

            <div className="stay-booked">
              <i className="bi bi-calendar3" />
              Booked on {dateLabel((confirmation.paidAt || "").slice(0, 10))}
            </div>
          </div>

          <div className="stay-body">
            {/* Left */}

            <div className="stay-left">
              <span className="stay-label">HOTEL</span>

              <h3>{booking.hotel.name}</h3>

              <p>{booking.hotel.location}</p>

              <span className="room-name">{booking.room?.name}</span>
            </div>

            {/* Center */}

            <div className="stay-middle">
              <div className="hotel-circle">
                <i className="bi bi-building" />
              </div>

              <span>
                {booking.nights} night
                {booking.nights > 1 ? "s" : ""} stay
              </span>

              <div className="timeline" />
            </div>

            {/* Right */}

            <div className="stay-right">
              <span className="stay-label">DATES</span>

              <h3>{dateLabel(search.checkIn)}</h3>

              <p>to {dateLabel(search.checkOut)}</p>

              <span className="guest-count">
                <i className="bi bi-person-fill" />
                {search.adults + search.children} Guest
                {search.adults + search.children > 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </section>

        {/* ==========================
            Inclusions
        =========================== */}

        <section className="inclusion-card">
          <h3>Inclusions</h3>

          <div className="inclusion-list">
            {realFeatureTags(booking.hotel, booking.room).map((item, index) => (
              <div key={item} className="inclusion-row">
                <div className="inclusion-left">
                  <div className="check-circle">
                    <i className="bi bi-check-lg" />
                  </div>

                  <span className="serial">{index + 1}</span>
                </div>

                <div className="inclusion-name">{item}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ==========================
            Bottom Note
        =========================== */}

        <section className="info-box">
          <i className="bi bi-info-circle-fill" />

          <p>
            Carry a valid government ID during check-in. Early check-in and late
            check-out are subject to hotel availability.
          </p>
        </section>
      </main>
    </div>
  );
}
