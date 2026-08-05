import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Header from "../../components/common/Header/Header";
import { MdRemoveRedEye } from "react-icons/md";
import { Calendar } from "../../components/SearchBar/common/SearchFields";
import "./Bookings.css";
import { getLocalCabBookings } from "../../utils/localCabBookings";

const typeLabels = { flight: "Flight", bus: "Bus", hotel: "Hotel", package: "Holiday Package", cab: "Cab" };

const formatAmount = (amount, currency = "INR") => {
  if (amount == null || amount === "") return "Amount unavailable";
  return `${currency} ${Number(amount).toLocaleString("en-IN")}`;
};

export default function Bookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  
  // Filter States
  const [filterBookingDate, setFilterBookingDate] = useState("");
  const [filterTravelDate, setFilterTravelDate] = useState("");
  const [filterPaymentDate, setFilterPaymentDate] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterCategoryType, setFilterCategoryType] = useState("");

  const [showBookingCal, setShowBookingCal] = useState(false);
  const [showTravelCal, setShowTravelCal] = useState(false);

  const bookingCalRef = useRef(null);
  const travelCalRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (bookingCalRef.current && !bookingCalRef.current.contains(event.target)) setShowBookingCal(false);
      if (travelCalRef.current && !travelCalRef.current.contains(event.target)) setShowTravelCal(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let active = true;
    api.get("/api/bookings")
      .then(({ data }) => {
        if (!active) return;
        const remoteBookings = Array.isArray(data?.bookings) ? data.bookings : [];
        const localBookings = getLocalCabBookings().filter((local) => !remoteBookings.some((remote) => remote.bookingRef === local.bookingRef));
        setBookings([...remoteBookings, ...localBookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        setState("success");
      })
      .catch((requestError) => {
        if (!active) return;
        const localBookings = getLocalCabBookings();
        if (localBookings.length) { setBookings(localBookings); setState("success"); return; }
        setError(requestError.response?.status === 401 ? "Please log in to view your trips." : requestError.response?.data?.error || "Bookings could not be loaded.");
        setState("error");
      });
    return () => { active = false; };
  }, []);

  const totalBookings = bookings.length;
  const upcomingBookings = bookings.filter(b => b.status === "Pending" || b.status === "Upcoming" || b.status === "Confirmed").length;
  const pendingPayments = bookings.filter(b => b.status === "Pending").length;

  const filteredBookings = bookings.filter((b) => {
    let match = true;
    
    // Simple exact match logic for dropdowns
    if (filterStatus && String(b.status || "").toLowerCase() !== filterStatus.toLowerCase()) match = false;
    if (filterCategory && String(b.type || "").toLowerCase() !== filterCategory.toLowerCase()) match = false;
    
    // For dates, typically we'd compare ISO strings or parts. As a placeholder for future real date logic:
    if (filterBookingDate && b.createdAt && !b.createdAt.startsWith(filterBookingDate)) match = false;
    if (filterTravelDate && b.travelDate && !b.travelDate.startsWith(filterTravelDate)) match = false;
    
    // Category type and Pending payment date are placeholders since the backend doesn't support them yet
    
    return match;
  });

  return (
    <>
      <Header />
      <main className="dash-page">
        <div className="dash-container">
          
          <div className="dash-header">
            <h1>Booking Dashboard</h1>
          </div>

          {/* 1. Summary Cards */}
          <div className="dash-summary-cards">
            <div className="dash-card">
              <div className="dash-card-title">All Bookings</div>
              <div className="dash-card-value">{state === 'success' ? totalBookings : '-'}</div>
            </div>
            <div className="dash-card">
              <div className="dash-card-title">Upcoming Travel</div>
              <div className="dash-card-value">{state === 'success' ? upcomingBookings : '-'}</div>
            </div>
            <div className="dash-card">
              <div className="dash-card-title">Pending Payment</div>
              <div className="dash-card-value dash-card-value--alert">{state === 'success' ? pendingPayments : '-'}</div>
            </div>
          </div>

          {/* 2. Filter Section */}
          <div className="dash-filter-section">
            <div className="dash-filter-group" ref={bookingCalRef} style={{ position: 'relative' }}>
              <label>Booking Date</label>
              <div 
                className="dash-filter-input" 
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '4.2rem' }}
                onClick={() => setShowBookingCal(!showBookingCal)}
              >
                {filterBookingDate ? new Date(filterBookingDate).toLocaleDateString('en-GB') : "Select Date"}
                <i className="bi bi-calendar3"></i>
              </div>
              {showBookingCal && (
                <div style={{ position: 'absolute', top: '100%', left: 0, zIndex: 50, background: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderRadius: '8px', marginTop: '4px' }}>
                  <Calendar months={1} selectedDate={filterBookingDate} onDateSelect={(d) => { setFilterBookingDate(d); setShowBookingCal(false); }} />
                </div>
              )}
            </div>
            
            <div className="dash-filter-group" ref={travelCalRef} style={{ position: 'relative' }}>
              <label>Travel Date</label>
              <div 
                className="dash-filter-input" 
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '4.2rem' }}
                onClick={() => setShowTravelCal(!showTravelCal)}
              >
                {filterTravelDate ? new Date(filterTravelDate).toLocaleDateString('en-GB') : "Select Date"}
                <i className="bi bi-calendar3"></i>
              </div>
              {showTravelCal && (
                <div style={{ position: 'absolute', top: '100%', left: 0, zIndex: 50, background: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderRadius: '8px', marginTop: '4px' }}>
                  <Calendar months={1} selectedDate={filterTravelDate} onDateSelect={(d) => { setFilterTravelDate(d); setShowTravelCal(false); }} />
                </div>
              )}
            </div>

            <div className="dash-filter-group">
              <label>Pending Payment</label>
              <select 
                className="dash-filter-input" 
                value={filterPaymentDate} 
                onChange={(e) => setFilterPaymentDate(e.target.value)}
              >
                <option value="">All</option>
                <option value="1">Less than 1 day</option>
                <option value="3">Less than 3 days</option>
                <option value="5">Less than 5 days</option>
                <option value="7">Less than 7 days</option>
                <option value="15">Less than 15 days</option>
                <option value="25">Less than 25 days</option>
                <option value="30">Less than 30 days</option>
                <option value="30+">More than 30 days</option>
              </select>
            </div>
            <div className="dash-filter-group">
              <label>Booking Status</label>
              <select className="dash-filter-input" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="">All Statuses</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Pending">Pending</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div className="dash-filter-group">
              <label>Category</label>
              <select className="dash-filter-input" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                <option value="">All Categories</option>
                <option value="flight">Flight</option>
                <option value="hotel">Hotel</option>
                <option value="cab">Cab</option>
              </select>
            </div>
            <div className="dash-filter-group">
              <label>Category Type</label>
              <select className="dash-filter-input" value={filterCategoryType} onChange={(e) => setFilterCategoryType(e.target.value)}>
                <option value="">All Types</option>
                <option value="domestic">Domestic</option>
                <option value="international">International</option>
              </select>
            </div>
          </div>

          {/* 3. Overview of Booking Table */}
          <div className="dash-table-wrapper">
            <div className="dash-table-header">
              <h2>Overview of Booking</h2>
            </div>
            
            {state === "loading" && <div className="dash-state">Loading booking data...</div>}
            {state === "error" && <div className="dash-state dash-state--error">{error}</div>}
            {state === "success" && filteredBookings.length === 0 && (
              <div className="dash-state">No bookings found matching the criteria.</div>
            )}

            {state === "success" && filteredBookings.length > 0 && (
              <table className="dash-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}><input type="checkbox" /></th>
                    <th>Booking Date</th>
                    <th>Booking ID</th>
                    <th>Primary Traveller</th>
                    <th>Travel Date</th>
                    <th>Travel Details</th>
                    <th>Booked By</th>
                    <th>Booking Status</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td><input type="checkbox" /></td>
                      <td>{booking.createdAt ? new Date(booking.createdAt).toLocaleDateString("en-IN") : "-"}</td>
                      <td>
                        <strong style={{ display: 'block', color: '#0f172a' }}>{booking.bookingRef || "-"}</strong>
                        <span style={{ fontSize: '1.15rem', color: '#64748b', display: 'block', marginTop: '0.3rem' }}>
                          {typeLabels[booking.type] || "Booking"}{booking.categoryType ? ` · ${booking.categoryType}` : ""}
                        </span>
                      </td>
                      <td>{booking.travellerName || "Primary User"}</td>
                      <td>{booking.travelDate || "-"}</td>
                      <td>
                        <span className="dash-badge">{typeLabels[booking.type] || "Booking"}</span>
                        <div style={{ marginTop: '0.4rem', fontSize: '1.2rem', color: '#64748b' }}>{booking.title || booking.subtitle || "Details available"}</div>
                      </td>
                      <td>{booking.bookedBy || "Self"}</td>
                      <td>
                        <span className={`dash-status dash-status--${String(booking.status || "pending").toLowerCase()}`}>
                          {booking.status || "Pending"}
                        </span>
                      </td>
                      <td><strong>{formatAmount(booking.amount, booking.currency)}</strong></td>
                      <td>
                        <button className="dash-action-btn" onClick={() => navigate(`/bookings/${booking.id}`)} title="View Details">
                          <MdRemoveRedEye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          
        </div>
      </main>
    </>
  );
}

export { formatAmount, typeLabels };
