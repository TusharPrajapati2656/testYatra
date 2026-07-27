import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Header from "../../components/common/Header/Header";
import "./Bookings.css";

const typeLabels = { flight: "Flight", bus: "Bus", hotel: "Hotel", package: "Holiday Package" };

const formatAmount = (amount, currency = "INR") => {
  if (amount === null || amount === undefined || amount === "") return "Amount unavailable";
  return `${currency} ${Number(amount).toLocaleString("en-IN")}`;
};

export default function Bookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/api/bookings")
      .then(({ data }) => {
        if (!active) return;
        setBookings(Array.isArray(data?.bookings) ? data.bookings : []);
        setState("success");
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.response?.status === 401 ? "Please log in to view your trips." : requestError.response?.data?.error || "Bookings could not be loaded.");
        setState("error");
      });
    return () => { active = false; };
  }, []);

  return (
    <>
      <Header />
      <main className="bookings-page">
        <div className="bookings-page__heading">
          <div><span className="bookings-page__eyebrow">Your travel account</span><h1>My Trips</h1><p>View your recent flights, hotels, buses and holiday packages.</p></div>
          <button type="button" className="bookings-page__back" onClick={() => navigate(-1)}>Back</button>
        </div>
        {state === "loading" && <div className="bookings-state">Loading your bookings...</div>}
        {state === "error" && <div className="bookings-state bookings-state--error" role="alert"><h2>Unable to load trips</h2><p>{error}</p><button type="button" onClick={() => window.location.reload()}>Try again</button></div>}
        {state === "success" && bookings.length === 0 && <div className="bookings-state"><h2>No trips yet</h2><p>Your confirmed bookings will appear here.</p></div>}
        {state === "success" && bookings.length > 0 && <div className="bookings-list">{bookings.map((booking) => (
          <button type="button" className="booking-card" key={booking.id} onClick={() => navigate(`/bookings/${booking.id}`)}>
            <span className={`booking-card__icon booking-card__icon--${booking.type}`}><i className={`bi bi-${booking.type === "flight" ? "airplane" : booking.type === "hotel" ? "building" : booking.type === "bus" ? "bus-front" : "briefcase"}`} /></span>
            <span className="booking-card__main"><span className="booking-card__type">{typeLabels[booking.type] || "Booking"}</span><strong>{booking.title || booking.bookingRef || "Travel booking"}</strong><small>{booking.subtitle || booking.pnr || "Booking details available"}</small></span>
            <span className="booking-card__meta"><span className={`booking-status booking-status--${String(booking.status || "pending").toLowerCase()}`}>{booking.status || "Pending"}</span><strong>{formatAmount(booking.amount, booking.currency)}</strong><small>{booking.createdAt ? new Date(booking.createdAt).toLocaleDateString("en-IN") : ""}</small></span>
            <i className="bi bi-chevron-right booking-card__arrow" />
          </button>
        ))}</div>}
      </main>
    </>
  );
}

export { formatAmount, typeLabels };
