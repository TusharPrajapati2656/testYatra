import { Navigate } from "react-router-dom";
import Header from "../../../booking/modules/Header/Header";
import Home from "../modules/Home/Home";
import HotelList from "../modules/HotelList/HotelList";
import PackageDetails from "../modules/PackageDetails/PackageDetails";
import Customize from "../modules/Customize/Customize";
import TravellerDetails from "../modules/TravellerDetails/TravellerDetails";
import Addons from "../modules/Addons/Addons";
import ReviewBooking from "../modules/ReviewBooking/ReviewBooking";
import Payment from "../modules/Payment/Payment";
import BookingSuccess from "../modules/BookingSuccess/BookingSuccess";

export const getPackageRoutes = ({
  search,
  setSearch,
  booking,
  setBooking,
  customize,
  setCustomize,
  traveller,
  setTraveller,
  contact,
  setContact,
  gst,
  setGst,
  emergencyContact,
  setEmergencyContact,
  selectedAddons,
  setSelectedAddons,
  confirmation,
  confirm,
}) => {
  const withHeader = (element, showHeader = true) => (
    <>
      {showHeader && <Header />}
      {element}
    </>
  );

  return [
    {
      path: "/package",
      element: withHeader(
        <Home search={search} setSearch={setSearch} />,
        false,
      ),
    },
    {
      path: "/packages",
      element: withHeader(
        <Home search={search} setSearch={setSearch} />,
        false,
      ),
    },
    {
      path: "/package/:id/hotels",
      element: withHeader(
        <HotelList
          booking={booking}
          setBooking={setBooking}
          customize={customize}
          setCustomize={setCustomize}
        />,
      ),
    },
    {
      path: "/package/:id",
      element: withHeader(
        <PackageDetails booking={booking} setBooking={setBooking} />,
      ),
    },
    {
      path: "/package/customize",
      element: withHeader(
        <Customize customize={customize} setCustomize={setCustomize} />,
      ),
    },
    {
      path: "/package/traveller-details",
      element: withHeader(
        <TravellerDetails
          traveller={traveller}
          setTraveller={setTraveller}
          contact={contact}
          setContact={setContact}
          gst={gst}
          setGst={setGst}
          emergencyContact={emergencyContact}
          setEmergencyContact={setEmergencyContact}
        />,
      ),
    },
    {
      path: "/package/addons",
      element: withHeader(
        <Addons
          selectedAddons={selectedAddons}
          setSelectedAddons={setSelectedAddons}
        />,
      ),
    },
    {
      path: "/package/review",
      element: withHeader(
        <ReviewBooking traveller={traveller} selectedAddons={selectedAddons} />,
      ),
    },
    {
      path: "/package/payment",
      element: withHeader(<Payment onConfirm={confirm} />),
    },
    {
      path: "/package/success",
      element: withHeader(<BookingSuccess confirmation={confirmation} />),
    },
    { path: "*", element: <Navigate to="/package" replace /> },
  ];
};
