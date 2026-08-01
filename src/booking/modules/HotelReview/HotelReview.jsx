import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  FaBed,
  FaSwimmingPool,
  FaWifi,
  FaUmbrellaBeach,
  FaLock,
} from "react-icons/fa";

import { isValidEmail, isValidPhone } from "../../../utils/validation/validation";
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
import api from "../../../services/api";

import "./HotelReview.css";

export default function HotelReview({
  search,
  booking,
  setHotelBooking,
  guest,
  contact,
  promo,
  setPromo,
}) {
  const navigate = useNavigate();
  const [quoteLoading, setQuoteLoading] = useState(true);
  const [quoteError, setQuoteError] = useState("");
  const hotelImages = booking.hotel?.images?.length
    ? booking.hotel.images
    : [booking.hotel?.imageUrl].filter(Boolean);
  const amenities = booking.hotel?.amenities || [];

  useEffect(() => {
    const bookingCode = booking.room?.bookingCode || booking.hotel?.bookingCode;
    if (!bookingCode) {
      setQuoteError("Hotel booking session expired. Please select the room again.");
      setQuoteLoading(false);
      return;
    }
    let active = true;
    api.post("/api/hotels/prebook", { bookingCode })
      .then(({ data: prebook }) => {
        const verifiedBookingCode = prebook.bookingCode || bookingCode;
        return api.post("/api/fees/quote", {
          bookingType: "hotel",
          bookingCode: verifiedBookingCode,
          cityId: search.cityId,
          scope: "global",
        }).then(({ data: quote }) => ({ prebook, quote, verifiedBookingCode }));
      })
      .then(({ prebook, quote, verifiedBookingCode }) => {
        if (!active) return;
        setHotelBooking((current) => ({
          ...current,
          room: {
            ...(current.room || {}),
            bookingCode: quote.bookingCode || verifiedBookingCode,
            price: Number(prebook.totalFare || prebook.netAmount || current.room?.price || 0),
            tax: Number(prebook.totalTax || current.room?.tax || 0),
            mealType: prebook.mealType || current.room?.mealType || "",
            isRefundable: prebook.isRefundable ?? current.room?.isRefundable,
            quoteId: quote.quoteId,
          },
          hotel: {
            ...(current.hotel || {}),
            bookingCode: quote.bookingCode || verifiedBookingCode,
            quoteId: quote.quoteId,
            price: Number(quote.totalPayable || current.hotel?.price || 0),
            isTotalPrice: true,
            isRefundable: prebook.isRefundable ?? current.hotel?.isRefundable,
            cancelPolicies: prebook.cancelPolicies || current.hotel?.cancelPolicies || [],
          },
        }));
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          setQuoteError("Please login again before confirming the hotel fare.");
          return;
        }
        setQuoteError(
          error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          "Hotel fare could not be confirmed.",
        );
      })
      .finally(() => { if (active) setQuoteLoading(false); });
    return () => { active = false; };
  }, [booking.hotel?.bookingCode, booking.room?.bookingCode, setHotelBooking]);

  if (!booking.hotel)
    return <Navigate replace to="/hotel-search-results" />;

  const guestReady =
    guest.title &&
    guest.first?.trim() &&
    guest.last?.trim() &&
    isValidEmail(contact.email) &&
    isValidPhone(contact.phone);

  if (!guestReady)
    return <Navigate replace to="/hotel-guest-details" />;

  if (quoteLoading) return (
    <div className="sb-app-bg">
      <Header />
      <Stepper steps={HOTEL_STEPS} currentStep={2} />
      <main className="sb-empty">
        <h3>Confirming hotel fare</h3>
        <p>We are checking the selected room with the hotel supplier.</p>
      </main>
    </div>
  );
  if (quoteError) return (
    <div className="sb-app-bg">
      <Header />
      <Stepper steps={HOTEL_STEPS} currentStep={2} />
      <main className="sb-empty">
        <h3>Hotel fare unavailable</h3>
        <p>{quoteError}</p>
        <div className="sb-empty-actions">
          <button className="sb-primary" onClick={() => window.location.reload()}>Try again</button>
          <button className="sb-back-link" onClick={() => navigate("/hotel-payment")}>Continue to payment</button>
          <button className="sb-back-link" onClick={() => navigate(`/hotels/${booking.hotel.id}`)}>Choose another room</button>
        </div>
      </main>
    </div>
  );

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
                src={hotelImages[0] || ""}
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

                    {booking.hotel.area},
                    {" "}
                    {booking.hotel.city}

                  </p>

                </div>

                <span className="hr-room-tag">

                  {booking.hotel.room}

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

                <div>

                  ⭐

                  {booking.hotel.stars}
                  {" "}
                  Star Hotel

                </div>

              </div>

              <div className="hr-amenities">

                {amenities.map((amenity) => (
                  <span key={amenity}>
                    <FaBed />
                    {amenity}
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
                placeholder="Enter promo code"
              />

              <button
                onClick={() => setPromo(true)}
              >
                {promo ? "Applied" : "Apply"}
              </button>

            </div>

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
