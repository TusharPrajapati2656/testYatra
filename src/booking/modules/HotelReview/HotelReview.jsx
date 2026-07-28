import { Navigate, useNavigate } from "react-router-dom";
import { FaBed, FaLock } from "react-icons/fa";

import {
  MdLocationOn,
  MdOutlineCalendarMonth,
  MdPeople,
  MdEdit,
  MdPhotoLibrary,
} from "react-icons/md";

import { dateLabel, HOTEL_STEPS } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
import PriceSummary from "../../../components/common/PriceSummary/PriceSummary";

import "./HotelReview.css";

// Real per-room/hotel fields derived into short badges — no fabricated
// amenities list (the real Hotel object's `amenities` array is always empty).
function realFeatureTags(hotel, room) {
  const tags = [];
  if (hotel?.category) tags.push(hotel.category);
  if (room?.mealType) tags.push(room.mealType);
  if (room?.isRefundable) tags.push("Free Cancellation");
  return tags;
}

export default function HotelReview({
  search,
  booking,
  guest,
  contact,
  gst,
  promo,
  setPromo,
}) {
  const navigate = useNavigate();

  if (!booking.hotel)
    return <Navigate replace to="/hotel-search-results" />;

  const guestReady =
    guest.title &&
    guest.first?.trim() &&
    guest.last?.trim() &&
    /\S+@\S+\.\S+/.test(contact.email) &&
    contact.phone?.length >= 10;

  if (!guestReady)
    return <Navigate replace to="/hotel-guest-details" />;

  return (
    <div className="hr-page">

      <Header />

      <Stepper steps={HOTEL_STEPS} currentStep={2} />

      <main className="hr-layout">

        {/* LEFT */}

        <section className="hr-left">

          {/* Heading */}

          <header className="hr-heading">

            <h1>
              Review your stay
              <span> ✨</span>
            </h1>

            <p>
              Almost there! Please review your booking details before
              proceeding to payment.
            </p>

          </header>

          {/* Hotel Card */}

          <section className="hr-card hr-hotel-card">

            <div className="hr-image-wrapper">

              <img
                src={booking.hotel.imageUrl}
                alt={booking.hotel.name}
              />

              <button className="hr-photo-btn">

                <MdPhotoLibrary />

                View Photos

              </button>

            </div>

            <div className="hr-hotel-content">

              <div className="hr-title-row">

                <div>

                  <h2>{booking.hotel.name}</h2>

                  <p>

                    <MdLocationOn />

                    {booking.hotel.location}

                  </p>

                </div>

                <span className="hr-room-tag">

                  {booking.room?.name}

                </span>

              </div>

              <div className="hr-date-row">

                <MdOutlineCalendarMonth />

                <span>

                  {dateLabel(search.checkIn)}

                  {" - "}

                  {dateLabel(search.checkOut)}

                </span>

                <span className="hr-divider">|</span>

                <span>

                  {booking.nights}
                  {" "}
                  Night

                  {booking.nights > 1 && "s"}

                </span>

              </div>

              <div className="hr-meta-row">

                <div>

                  <FaBed />

                  {search.rooms}
                  {" "}
                  Room

                  {search.rooms > 1 && "s"}

                </div>

                <div>

                  <MdPeople />

                  {search.adults}
                  {" "}
                  Adult

                  {search.adults > 1 && "s"}

                </div>

                {booking.hotel.starRating > 0 && (
                  <div>

                    ⭐

                    {booking.hotel.starRating}
                    {" "}
                    Star Hotel

                  </div>
                )}

              </div>

              <div className="hr-amenities">

                {realFeatureTags(booking.hotel, booking.room).map((tag) => (
                  <span key={tag}>
                    <FaBed />
                    {tag}
                  </span>
                ))}

              </div>

            </div>

          </section>

          {/* Guest Details */}

          <section className="hr-card">

            <div className="hr-card-header">

              <div>

                <h3>

                  Primary guest details

                </h3>

                <small>

                  <FaLock />

                  Your details are secured and encrypted

                </small>

              </div>

              <button
                className="hr-edit-btn"
                onClick={() =>
                  navigate("/hotel-guest-details")
                }
              >

                <MdEdit />

                Edit

              </button>

            </div>

            <div className="hr-info">

              <div className="hr-row">

                <span>Guest name</span>

                <strong>

                  {guest.title}
                  {" "}
                  {guest.first}
                  {" "}
                  {guest.last}

                </strong>

              </div>

              <div className="hr-row">

                <span>Mobile number</span>

                <strong>

                  {contact.countryCode || "+91"}

                  {" "}

                  {contact.phone}

                </strong>

              </div>

              <div className="hr-row">

                <span>Email address</span>

                <strong>

                  {contact.email}

                </strong>

              </div>

            </div>

          </section>

          {gst?.enabled && (
            <section className="hr-card">
              <div className="hr-card-header">
                <h3>GST details</h3>
                <button className="hr-edit-btn" onClick={() => navigate("/hotel-guest-details")}>
                  <MdEdit />
                  Edit
                </button>
              </div>
              <div className="hr-info">
                <div className="hr-row">
                  <span>Company name</span>
                  <strong>{gst.company || "—"}</strong>
                </div>
                <div className="hr-row">
                  <span>GSTIN</span>
                  <strong>{gst.number || "—"}</strong>
                </div>
              </div>
            </section>
          )}

          {/* Security */}

          <section className="hr-card hr-security">

            <div className="hr-security-icon">

              <FaLock />

            </div>

            <div>

              <h4>

                Safe & secure booking

              </h4>

              <p>

                Your personal information is protected
                with 256-bit SSL encryption.

              </p>

            </div>

          </section>

        </section>

        {/* RIGHT */}

        <aside className="hr-right">

          <PriceSummary
            type="hotel"
            search={search}
            booking={booking}
            promo={promo}
          />

          {/* Promo */}

          <section className="hr-card">

            <h4>

              Have a promo code?

            </h4>

            <div className="hr-promo">

              <input
                placeholder="Enter coupon code"
                value={promo}
                onChange={(e) => setPromo(e.target.value.toUpperCase())}
              />

            </div>

            {promo && (
              <small className="hr-note">
                Coupon verified when you pay
              </small>
            )}

          </section>

          {/* Trust */}

          <section className="hr-card hr-trust">

            <div>

              ⭐

              <span>

                Best Price

              </span>

            </div>

            <div>

              💳

              <span>

                No Hidden Charges

              </span>

            </div>

            <div>

              ⚡

              <span>

                Instant Confirmation

              </span>

            </div>

          </section>

          <button
            className="hr-payment-btn"
            onClick={() =>
              navigate("/hotel-payment")
            }
          >

            Continue to payment →

          </button>

          <small className="hr-note">

            You won't be charged yet

          </small>

        </aside>

      </main>

    </div>
  );
}