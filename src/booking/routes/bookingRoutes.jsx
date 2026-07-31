import { Navigate } from "react-router-dom";
import { buildTravellers } from "../shared/bookingData";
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
  legSelections,
  setLegSelections,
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
  hotelGst,
  setHotelGst,
  hotelPromo,
  setHotelPromo,
  hotelConfirmation,
  confirmHotel,
}) => {
  // Committing to a different flight/fare (or return flight/fare) starts the
  // downstream steps (passenger details, contact, GST, seat picks) fresh —
  // carrying another flight's filled-in data or seat selections into a new
  // booking is stale, not a convenience. Re-confirming the *same* flight(s)
  // (e.g. just clicking back and forward) leaves everything typed alone.
  const chooseFlight = (flight, fare, returnFlight, returnFare) => {
    if (
      booking.flight?.id !== flight?.id ||
      booking.returnFlight?.id !== (returnFlight?.id ?? null)
    ) {
      setTravellers(buildTravellers(search));
      setContact({ phone: "", email: "" });
      setGst({ enabled: false, number: "", company: "", email: "", address: "" });
      setLegSelections({
        outbound: { seats: [], meals: [], baggage: null },
        return: { seats: [], meals: [], baggage: null },
      });
    }
    setBooking({ flight, fare, returnFlight: returnFlight ?? null, returnFare: returnFare ?? null });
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
        guest={hotelGuest}
        setGuest={setHotelGuest}
        contact={hotelContact}
        setContact={setHotelContact}
        gst={hotelGst}
        setGst={setHotelGst}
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
        guest={hotelGuest}
        contact={hotelContact}
        gst={hotelGst}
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
        guest={hotelGuest}
        contact={hotelContact}
        gst={hotelGst}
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
        setBooking={setBooking}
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
      />
    ),
  },
  {
    path: "/seats",
    element: (
      <SeatPage
        search={search}
        booking={booking}
        setBooking={setBooking}
        travellers={travellers}
        contact={contact}
        insurance={insurance}
        promo={promo}
        legSelections={legSelections}
        onComplete={setLegSelections}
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
        legSelections={legSelections}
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
        legSelections={legSelections}
        insurance={insurance}
        promo={promo}
      />
    ),
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
  ];
};
