import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import Header from "../../components/common/Header/Header";
import { formatAmount, typeLabels } from "./Bookings";
import { MdArrowBack } from "react-icons/md";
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
    <>
      <Header />
      <main className="dash-page">
        <div className="dash-container">
          <div className="dash-header" style={{ display: 'flex', alignItems: 'center', gap: '1.6rem' }}>
            <button className="dash-action-btn" onClick={() => navigate("/bookings")} style={{ padding: '0.8rem' }} title="Back to My Trips">
              <MdArrowBack size={20} />
            </button>
            <h1>Booking Details</h1>
          </div>

          <div className="dash-table-wrapper" style={{ padding: '3rem' }}>
            {state === "loading" && <div className="dash-state">Loading booking details...</div>}
            {state === "error" && (
              <div className="dash-state dash-state--error">
                <h2>Unable to load booking</h2>
                <p>{error}</p>
              </div>
            )}
            {state === "success" && booking && (
              <section>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span className="dash-badge">{typeLabels[booking.type] || "Booking"}</span>
                    <h1 style={{ fontSize: '2.4rem', margin: '0.8rem 0', color: '#0f172a' }}>{booking.title || booking.bookingRef || "Booking details"}</h1>
                    <p style={{ fontSize: '1.4rem', color: '#64748b', margin: 0 }}>{booking.subtitle || ""}</p>
                  </div>
                  <span className={`dash-status dash-status--${String(booking.status || "pending").toLowerCase()}`} style={{ fontSize: '1.4rem', padding: '0.6rem 1.6rem' }}>
                    {booking.status || "Pending"}
                  </span>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.4rem', marginTop: '3rem', borderTop: '1px solid #e2e8f0', paddingTop: '3rem' }}>
                  <div>
                    <dt style={{ fontSize: '1.2rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.4rem', fontWeight: 600 }}>Booking reference</dt>
                    <dd style={{ fontSize: '1.6rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>{booking.bookingRef || "-"}</dd>
                  </div>
                  <div>
                    <dt style={{ fontSize: '1.2rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.4rem', fontWeight: 600 }}>PNR</dt>
                    <dd style={{ fontSize: '1.6rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>{booking.pnr || "-"}</dd>
                  </div>
                  <div>
                    <dt style={{ fontSize: '1.2rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.4rem', fontWeight: 600 }}>Amount</dt>
                    <dd style={{ fontSize: '1.6rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>{formatAmount(booking.amount, booking.currency)}</dd>
                  </div>
                  <div>
                    <dt style={{ fontSize: '1.2rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.4rem', fontWeight: 600 }}>Booked on</dt>
                    <dd style={{ fontSize: '1.6rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>{booking.createdAt ? new Date(booking.createdAt).toLocaleString("en-IN") : "-"}</dd>
                  </div>
                </div>
                
                <div style={{ marginTop: '4rem', display: 'flex', flexDirection: 'column', gap: '3rem' }}>
                  
                  {/* Itinerary Details */}
                  <div style={{ background: '#f8fafc', padding: '2.4rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <h3 style={{ fontSize: '1.6rem', color: '#0f172a', marginBottom: '1.6rem', fontWeight: 600 }}>Itinerary & Travel Details</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
                      {booking.from && (
                        <div>
                          <dt style={{ fontSize: '1.2rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Origin</dt>
                          <dd style={{ fontSize: '1.5rem', fontWeight: 500, color: '#334155', margin: 0 }}>{booking.from}</dd>
                        </div>
                      )}
                      {booking.to && (
                        <div>
                          <dt style={{ fontSize: '1.2rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Destination</dt>
                          <dd style={{ fontSize: '1.5rem', fontWeight: 500, color: '#334155', margin: 0 }}>{booking.to}</dd>
                        </div>
                      )}
                      {booking.travelDate && (
                        <div>
                          <dt style={{ fontSize: '1.2rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Departure</dt>
                          <dd style={{ fontSize: '1.5rem', fontWeight: 500, color: '#334155', margin: 0 }}>{booking.travelDate}</dd>
                        </div>
                      )}
                      {booking.returnDate && (
                        <div>
                          <dt style={{ fontSize: '1.2rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Return</dt>
                          <dd style={{ fontSize: '1.5rem', fontWeight: 500, color: '#334155', margin: 0 }}>{booking.returnDate}</dd>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Traveller Information */}
                  <div style={{ background: '#f8fafc', padding: '2.4rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <h3 style={{ fontSize: '1.6rem', color: '#0f172a', marginBottom: '1.6rem', fontWeight: 600 }}>Traveller Information</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
                      <div>
                        <dt style={{ fontSize: '1.2rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Primary Traveller</dt>
                        <dd style={{ fontSize: '1.5rem', fontWeight: 500, color: '#334155', margin: 0 }}>{booking.travellerName || "Details not provided"}</dd>
                      </div>
                      <div>
                        <dt style={{ fontSize: '1.2rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Contact Email</dt>
                        <dd style={{ fontSize: '1.5rem', fontWeight: 500, color: '#334155', margin: 0 }}>{booking.contactEmail || "N/A"}</dd>
                      </div>
                      <div>
                        <dt style={{ fontSize: '1.2rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Contact Phone</dt>
                        <dd style={{ fontSize: '1.5rem', fontWeight: 500, color: '#334155', margin: 0 }}>{booking.contactPhone || "N/A"}</dd>
                      </div>
                    </div>
                  </div>

                  {/* Payment Summary */}
                  <div style={{ background: '#f8fafc', padding: '2.4rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <h3 style={{ fontSize: '1.6rem', color: '#0f172a', marginBottom: '1.6rem', fontWeight: 600 }}>Payment Summary</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #cbd5e1', paddingBottom: '1rem', marginBottom: '1rem' }}>
                      <span style={{ fontSize: '1.4rem', color: '#475569' }}>Base Fare</span>
                      <span style={{ fontSize: '1.4rem', color: '#334155', fontWeight: 500 }}>{formatAmount(booking.amount, booking.currency)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '1.6rem', color: '#0f172a', fontWeight: 600 }}>Total Paid</span>
                      <span style={{ fontSize: '1.6rem', color: '#2563eb', fontWeight: 700 }}>{formatAmount(booking.amount, booking.currency)}</span>
                    </div>
                  </div>

                </div>
              </section>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
