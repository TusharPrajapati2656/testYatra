import { Navigate } from "react-router-dom";
import Home from "../modules/Home/Home";
import HotelHome from "../modules/HotelHome/HotelHome";
import HotelResults from "../modules/HotelResults/HotelResults";
import HotelDetail from "../modules/HotelDetail/HotelDetail";
import HotelGuestDetails from "../modules/HotelGuestDetails/HotelGuestDetails";
import HotelReview from "../modules/HotelReview/HotelReview";
import HotelPayment from "../modules/HotelPayment/HotelPayment";
import HotelTicket from "../modules/HotelTicket/HotelTicket";
import Results from "../modules/Results/Results";
import Review from "../modules/Review/Review";
import SeatPage from "../modules/SeatPage/SeatPage";
import Payment from "../modules/Payment/Payment";
import Ticket from "../modules/Ticket/Ticket";

export const getBookingRoutes = ({
  search,
  updateSearch,
  booking,
  setBooking,
  travellers,
  setTravellers,
  contact,
  setContact,
  gst,
  setGst,
  insurance,
  setInsurance,
  promo,
  setPromo,
  selectedSeats,
  selectedAddons,
  setSelectedAddons,
  setSelectedSeats,
  bookingAddons,
  setBookingAddons,
  confirm,
  confirmation,
  hotelSearch,
  setHotelSearch,
  hotelBooking,
  setHotelBooking,
  hotelGuest,
  setHotelGuest,
  hotelContact,
  setHotelContact,
  hotelPromo,
  setHotelPromo,
  quoteId,
  setQuoteId,
  hotelConfirmation,
  confirmHotel,
}) => {
  // Committing to a different flight/fare starts the downstream steps
  // (passenger details, contact, GST, seat picks) fresh — carrying another
  // flight's filled-in data or seat selections into a new booking is stale,
  // not a convenience. Re-confirming the *same* flight (e.g. just clicking
  // back and forward) leaves everything the user already typed alone.
  const chooseFlight = (flight, fare) => {
    if (booking.flight?.id !== flight?.id) {
      setTravellers(
        Array.from({ length: search.adults || 1 }, () => ({
          title: "",
          gender: "",
          first: "",
          last: "",
          dateOfBirth: "",
          nationality: "",
        })),
      );
      setContact({ phone: "", email: "" });
      setGst({ enabled: false, number: "", company: "", email: "", address: "" });
      setSelectedSeats([]);
      setBookingAddons({ meals: [], baggage: null });
    }
    setBooking({ flight, fare });
  };

  return [
    {
      path: "/",
      element: <Home search={search} setSearch={updateSearch} />,
    },
    {
      path: "/hotels",
      element: (
        <HotelHome
          hotelSearch={hotelSearch}
          setHotelSearch={setHotelSearch}
        />
      ),
    },
    {
      path: "/hotel-search-results",
      element: (
        <HotelResults
          setHotelSearch={setHotelSearch}
          hotelBooking={hotelBooking}
          setHotelBooking={setHotelBooking}
        />
      ),
    },
    {
      path: "/hotels/:code",
      element: (
        <HotelDetail
          hotelSearch={hotelSearch}
          setHotelBooking={setHotelBooking}
        />
      ),
    },
    {
      path: "/hotel-guest-details",
      element: (
        <HotelGuestDetails
          search={hotelSearch}
          booking={hotelBooking}
          setHotelBooking={setHotelBooking}
          guest={hotelGuest}
          setGuest={setHotelGuest}
          contact={hotelContact}
          setContact={setHotelContact}
          promo={hotelPromo}
          setPromo={setHotelPromo}
        />
      ),
    },
    {
      path: "/hotel-review",
      element: (
        <HotelReview
          search={hotelSearch}
          booking={hotelBooking}
          setHotelBooking={setHotelBooking}
          guest={hotelGuest}
          contact={hotelContact}
          promo={hotelPromo}
          setPromo={setHotelPromo}
        />
      ),
    },
    {
      path: "/hotel-payment",
      element: (
        <HotelPayment
          search={hotelSearch}
          booking={hotelBooking}
          setHotelBooking={setHotelBooking}
          guest={hotelGuest}
          contact={hotelContact}
          promo={hotelPromo}
          onConfirm={confirmHotel}
        />
      ),
    },
    {
      path: "/hotel-ticket",
      element: (
        <HotelTicket
          search={hotelSearch}
          booking={hotelBooking}
          guest={hotelGuest}
          contact={hotelContact}
          confirmation={hotelConfirmation}
        />
      ),
    },
    {
      path: "/flights",
      element: (
        <Results
          search={search}
          setSearch={updateSearch}
          chooseFlight={chooseFlight}
        />
      ),
    },
    {
      path: "/review",
      element: (
        <Review
          search={search}
          booking={booking}
          travellers={travellers}
          setTravellers={setTravellers}
          contact={contact}
          setContact={setContact}
          gst={gst}
          setGst={setGst}
          insurance={insurance}
          setInsurance={setInsurance}
          promo={promo}
          setPromo={setPromo}
          setQuoteId={setQuoteId}
        />
      ),
    },
    {
      path: "/seats",
      element: (
        <SeatPage
          search={search}
          booking={booking}
          travellers={travellers}
          contact={contact}
          insurance={insurance}
          promo={promo}
          onSeats={setSelectedSeats}
          onAddons={setBookingAddons}
        />
      ),
    },
    {
      path: "/payment",
      element: (
        <Payment
          search={search}
          booking={booking}
          travellers={travellers}
          contact={contact}
          gst={gst}
          insurance={insurance}
          promo={promo}
          selectedSeats={selectedSeats}
          bookingAddons={bookingAddons}
          onConfirm={confirm}
        />
      ),
    },
    {
      path: "/ticket",
      element: (
        <Ticket
          search={search}
          booking={booking}
          travellers={travellers}
          contact={contact}
          confirmation={confirmation}
          selectedSeats={selectedSeats}
        />
      ),
    },
    {
      path: "*",
      element: <Navigate to="/" replace />,
    },
  ];
};
