import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import Header from "../../components/common/Header/Header";
import { formatAmount, typeLabels } from "./Bookings";
import "./Bookings.css";

export default function BookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/api/bookings/${encodeURIComponent(id)}`)
      .then(({ data }) => { setBooking(data?.booking || data); setState("success"); })
      .catch((requestError) => { setError(requestError.response?.status === 404 ? "Booking not found." : requestError.response?.status === 401 ? "Please log in to view this booking." : requestError.response?.data?.error || "Booking details could not be loaded."); setState("error"); });
  }, [id]);

  return (
    <><Header /><main className="bookings-page booking-detail-page"><button type="button" className="bookings-page__back" onClick={() => navigate("/bookings")}><i className="bi bi-arrow-left" /> Back to My Trips</button>{state === "loading" && <div className="bookings-state">Loading booking details...</div>}{state === "error" && <div className="bookings-state bookings-state--error" role="alert"><h2>Unable to load booking</h2><p>{error}</p></div>}{state === "success" && booking && <section className="booking-detail-card"><div className="booking-detail-card__header"><div><span className="bookings-page__eyebrow">{typeLabels[booking.type] || "Booking"}</span><h1>{booking.title || booking.bookingRef || "Booking details"}</h1><p>{booking.subtitle || ""}</p></div><span className="booking-status booking-status--large">{booking.status || "Pending"}</span></div><dl className="booking-detail-grid"><div><dt>Booking reference</dt><dd>{booking.bookingRef || "-"}</dd></div><div><dt>PNR</dt><dd>{booking.pnr || "-"}</dd></div><div><dt>Amount</dt><dd>{formatAmount(booking.amount, booking.currency)}</dd></div><div><dt>Booked on</dt><dd>{booking.createdAt ? new Date(booking.createdAt).toLocaleString("en-IN") : "-"}</dd></div></dl><pre className="booking-detail-raw">{JSON.stringify(booking, null, 2)}</pre></section>}</main></>
  );
}
