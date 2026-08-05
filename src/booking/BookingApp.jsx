import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { defaultSearch, defaultHotelSearch } from "./shared/bookingData";
import { getBookingRoutes } from "./routes/bookingRoutes";
import { getPackageRoutes } from "../pages/Package/routes/packageRoutes";
import { getCabRoutes } from "../pages/Cab/routes/cabRoutes";
import { getVisaRoutes } from "../pages/Visa/routes/visaRoutes";
import { getInternalLinksRoutes } from "../pages/InternalLinks/routes/internalLinksRoutes";
import {
  defaultSearch as defaultPackageSearch,
  defaultCustomize,
  defaultTraveller,
  defaultContact,
  defaultGst,
  defaultEmergencyContact,
} from "../pages/Package/shared/packageData";
import {
  defaultCabSearch,
  defaultRider,
} from "../pages/Cab/shared/cabData";
import { defaultVisaApplicant } from "../pages/Visa/shared/visaData";
import Footer from "../components/common/Footer/Footer";
import Profile from "../pages/Profile/Profile";
import Bookings from "../pages/Bookings/Bookings";
import BookingDetail from "../pages/Bookings/BookingDetail";
import Wallet from "../pages/Wallet/Wallet";
import Wishlist from "../pages/Wishlist/Wishlist";
import "../pages/Package/shared/flow.css";
import "./booking.css";
import "../responsive.css";

export default function BookingApp() {
  const [search, setSearch] = useState(defaultSearch);
  const [booking, setBooking] = useState({ flight: null, fare: null });
  const [travellers, setTravellers] = useState([
    {
      title: "",
      gender: "",
      first: "",
      last: "",
      dateOfBirth: "",
      nationality: "",
    },
  ]);
  const [contact, setContact] = useState({ phone: "", email: "" });


  const [quoteId, setQuoteId] = useState(null);


  const [gst, setGst] = useState({
    enabled: false,
    number: "",
    company: "",
    email: "",
    address: "",
  });
  const [insurance, setInsurance] = useState(false);
  const [promo, setPromo] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  // { meals: MealSelection[], baggage: BaggageOption|null } — set when
  // leaving /seats, read on /payment to build the real booking payload.
  const [bookingAddons, setBookingAddons] = useState({ meals: [], baggage: null });
  const [hotelSearch, setHotelSearch] = useState(defaultHotelSearch);
  const [hotelBooking, setHotelBooking] = useState({ hotel: null, nights: 1 });
  const [hotelGuest, setHotelGuest] = useState({
    title: "",
    first: "",
    last: "",
  });
  const [hotelContact, setHotelContact] = useState({ phone: "", email: "" });
  const [hotelPromo, setHotelPromo] = useState(false);
  const [hotelConfirmation, setHotelConfirmation] = useState(null);
  const [packageSearch, setPackageSearch] = useState(defaultPackageSearch);
  const [packageBooking, setPackageBooking] = useState({ packageId: null, title: null });
  const [packageCustomize, setPackageCustomize] = useState(defaultCustomize);
  const [packageTraveller, setPackageTraveller] = useState(defaultTraveller);
  const [packageContact, setPackageContact] = useState(defaultContact);
  const [packageGst, setPackageGst] = useState(defaultGst);
  const [packageEmergencyContact, setPackageEmergencyContact] = useState(defaultEmergencyContact);
  const [packageSelectedAddons, setPackageSelectedAddons] = useState([]);
  const [packageConfirmation, setPackageConfirmation] = useState(null);
  const [cabSearch, setCabSearch] = useState(defaultCabSearch);
  const [cabBooking, setCabBooking] = useState({ cab: null, fare: null });
  const [cabRider, setCabRider] = useState(defaultRider);
  const [cabPromo, setCabPromo] = useState(false);
  const [cabConfirmation, setCabConfirmation] = useState(null);
  const [visaApplicant, setVisaApplicant] = useState(defaultVisaApplicant);
  const [visaConfirmation, setVisaConfirmation] = useState(null);
  const location = useLocation();
  // React Router doesn't reset scroll on navigation — without this, going
  // from a scrolled-down results/flight list to e.g. /review lands the new
  // page mid-scroll instead of at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  const updateSearch = (next) => {
    const normalized = {
      ...next,
      tripType:
        next.tripType === "round-trip"
          ? "round"
          : next.tripType === "multi-city" || next.tripType === "multicity"
            ? "multi"
            : next.tripType || "oneway",
    };
    setSearch(normalized);
    setTravellers((current) =>
      Array.from(
        { length: normalized.adults },
        (_, i) =>
          current[i] || {
            title: "",
            gender: "",
            first: "",
            last: "",
            dateOfBirth: "",
            nationality: "",
          },
      ),
    );
  };
  const confirm = (data) => {
    setConfirmation(data);
    localStorage.setItem(
      "YatraB2B-last-booking",
      JSON.stringify({
        ...data,
        search,
        booking,
        travellers,
        contact,
        gst,
        selectedSeats,
        bookingAddons,
      }),
    );
  };
  const confirmHotel = (data) => {
    setHotelConfirmation(data);
    localStorage.setItem(
      "YatraB2B-last-hotel-booking",
      JSON.stringify({
        ...data,
        search: hotelSearch,
        booking: hotelBooking,
        guest: hotelGuest,
        contact: hotelContact,
      }),
    );
  };
  const routes = getBookingRoutes({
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
    confirmation,
    selectedSeats,
    setSelectedSeats,
    bookingAddons,
    setBookingAddons,
    confirm,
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
  });

  const packageRoutes = getPackageRoutes({
    search: packageSearch,
    setSearch: setPackageSearch,
    booking: packageBooking,
    setBooking: setPackageBooking,
    customize: packageCustomize,
    setCustomize: setPackageCustomize,
    traveller: packageTraveller,
    setTraveller: setPackageTraveller,
    contact: packageContact,
    setContact: setPackageContact,
    gst: packageGst,
    setGst: setPackageGst,
    emergencyContact: packageEmergencyContact,
    setEmergencyContact: setPackageEmergencyContact,
    selectedAddons: packageSelectedAddons,
    setSelectedAddons: setPackageSelectedAddons,
    confirmation: packageConfirmation,
    confirm: setPackageConfirmation,
  });

  const cabRoutes = getCabRoutes({
    search: cabSearch,
    setSearch: setCabSearch,
    booking: cabBooking,
    setBooking: setCabBooking,
    rider: cabRider,
    setRider: setCabRider,
    promo: cabPromo,
    setPromo: setCabPromo,
    confirmation: cabConfirmation,
    confirm: setCabConfirmation,
  });

  const visaRoutes = getVisaRoutes({
    applicant: visaApplicant,
    setApplicant: setVisaApplicant,
    confirmation: visaConfirmation,
    confirm: setVisaConfirmation,
  });



  // const [quoteId, setQuoteId] = useState(null);



  // Static SEO/internal-linking routes (About, Support, Corporate, Travel
  // Guides) — no booking state required, so the factory takes no args.
  const internalLinksRoutes = getInternalLinksRoutes();

  const renderWithFooter = (element) => (
    <>
      {element}
      <Footer />
    </>
  );

  return (
    <Routes location={location}>
      {routes.map((route) => (
        <Route key={route.path} path={route.path} element={renderWithFooter(route.element)} />
      ))}
      <Route path="/bookings" element={<Bookings />} />
      <Route path="/bookings/:id" element={<BookingDetail />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/wallet" element={<Wallet />} />
      <Route path="/wishlist" element={<Wishlist />} />
      {packageRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={renderWithFooter(route.element)} />
      ))}
      {cabRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={renderWithFooter(route.element)} />
      ))}
      {visaRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={renderWithFooter(route.element)} />
      ))}
      {internalLinksRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={renderWithFooter(route.element)} />
      ))}
      {/* Catch-all: redirect truly unknown URLs to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
