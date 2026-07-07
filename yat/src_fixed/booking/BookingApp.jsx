import { useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { defaultSearch, defaultHotelSearch } from "./shared/bookingData";
import { getBookingRoutes } from "./routes/bookingRoutes";
import { getPackageRoutes } from "../pages/Package/routes/packageRoutes";
import {
  defaultSearch as defaultPackageSearch,
  defaultCustomize,
  defaultTraveller,
  defaultContact,
  defaultGst,
  defaultEmergencyContact,
} from "../pages/Package/shared/packageData";
import Footer from "../pages/Package/modules/Footer/Footer";
import "./booking.css";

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
  const [gst, setGst] = useState({
    enabled: false,
    number: "",
    company: "",
    email: "",
    address: "",
  });
  const [insurance, setInsurance] = useState(true);
  const [promo, setPromo] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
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
  const location = useLocation();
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
      {packageRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={renderWithFooter(route.element)} />
      ))}
    </Routes>
  );
}
