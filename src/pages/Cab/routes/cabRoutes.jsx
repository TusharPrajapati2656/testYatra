import CabHome from "../../../booking/modules/CabHome/CabHome";
import CabResults from "../modules/CabResults/CabResults";
import CabDetails from "../modules/CabDetails/CabDetails";
import RiderDetails from "../modules/RiderDetails/RiderDetails";
import CabReview from "../modules/CabReview/CabReview";
import CabPayment from "../modules/CabPayment/CabPayment";
import CabConfirmation from "../modules/CabConfirmation/CabConfirmation";
import TaxiTourDetails from "../modules/TaxiTourDetails/TaxiTourDetails";

export const getCabRoutes = ({
  search,
  setSearch,
  booking,
  setBooking,
  rider,
  setRider,
  promo,
  setPromo,
  confirmation,
  confirm,
}) => [
  {
    path: "/cabs",
    element: <CabHome cabSearch={search} setCabSearch={setSearch} />,
  },
  {
    path: "/cab/tour-details",
    element: <TaxiTourDetails setCabBooking={setBooking} />,
  },
  {
    path: "/cab-results",
    element: (
      <CabResults
        setCabSearch={setSearch}
        setCabBooking={setBooking}
      />
    ),
  },
  {
    path: "/cabs/:id",
    element: (
      <CabDetails
        cabSearch={search}
        setCabBooking={setBooking}
      />
    ),
  },
  {
    path: "/cab/rider-details",
    element: (
      <RiderDetails
        cabBooking={booking}
        rider={rider}
        setRider={setRider}
      />
    ),
  },
  {
    path: "/cab/review",
    element: (
      <CabReview
        cabSearch={search}
        cabBooking={booking}
        rider={rider}
        promo={promo}
        setPromo={setPromo}
      />
    ),
  },
  {
    path: "/cab/payment",
    element: (
      <CabPayment
        cabSearch={search}
        cabBooking={booking}
        rider={rider}
        promo={promo}
        onConfirm={confirm}
      />
    ),
  },
  {
    path: "/cab/success",
    element: (
      <CabConfirmation
        cabSearch={search}
        cabBooking={booking}
        rider={rider}
        confirmation={confirmation}
      />
    ),
  },
];
