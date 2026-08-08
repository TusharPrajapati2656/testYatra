import { useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../components/common/Header/Header";
import { useHotelTicketData } from "./hooks/useHotelTicketData";
import TicketToolbar from "./components/TicketToolbar";
import VoucherBrand from "./components/VoucherBrand";
import BookingIdsStrip from "./components/BookingIdsStrip";
import HotelStaySection from "./components/HotelStaySection";
import GuestAmountRoom from "./components/GuestAmountRoom";
import AmountPaidBar from "./components/AmountPaidBar";
import ImportantInfoSection from "./components/ImportantInfoSection";
import AmenitiesSection from "./components/AmenitiesSection";
import HotelPrivacySection from "./components/HotelPrivacySection";
import AdvertisementSection from "./components/AdvertisementSection";
import VoucherFooter from "./components/VoucherFooter";
import "./HotelTicket.css";

export default function HotelTicket({ booking, search, guest, contact }) {
  const navigate = useNavigate();
  const printRef = useRef(null);

  const data = useHotelTicketData({ booking, search, guest, contact });

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleHome = useCallback(() => {
    navigate("/");
  }, [navigate]);

  return (
    <div className="ht-page">
      <div className="no-print">
        <Header />
      </div>

      <TicketToolbar onHome={handleHome} onPrint={handlePrint} />

      <main className="ht-voucher" ref={printRef}>
        <VoucherBrand
          bookingId={data.bookingId}
          hotelConfirmationNo={data.hotelConfirmationNo}
        />
        
        <HotelStaySection
          hotel={data.hotel}
          hotelImage={data.hotelImage}
          hotelAddress={data.hotelAddress}
          guestPhone={data.guestPhone}
          guestEmail={data.guestEmail}
          checkInDate={data.checkInDate}
          checkOutDate={data.checkOutDate}
          nights={data.nights}
        />

        <GuestAmountRoom
          primaryGuest={data.primaryGuest}
          occupancyLabel={data.occupancyLabel}
          additionalGuests={data.additionalGuests}
          room={data.room}
        />

        <AmountPaidBar totalPaid={data.totalPaid} />

        <ImportantInfoSection />
        <AmenitiesSection />
        <HotelPrivacySection hotel={data.hotel} />

        <AdvertisementSection />
        <VoucherFooter paymentDate={data.paymentDate} />
      </main>
    </div>
  );
}
