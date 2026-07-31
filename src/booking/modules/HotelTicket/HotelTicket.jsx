import { useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../components/common/Header/Header";
import { useHotelTicketData } from "./hooks/useHotelTicketData";
import TicketToolbar from "./components/TicketToolbar";
import VoucherBrand from "./components/VoucherBrand";
import BookingIdsStrip from "./components/BookingIdsStrip";
import HotelStaySection from "./components/HotelStaySection";
import GuestAmountRoom from "./components/GuestAmountRoom";
import ImportantInfoSection from "./components/ImportantInfoSection";
import AmenitiesSection from "./components/AmenitiesSection";
import VoucherFooter from "./components/VoucherFooter";
import "./HotelTicket.css";
import AdvertisementSection from "./components/AdvertisementSection";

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
        <VoucherBrand />

        <BookingIdsStrip
          bookingId={data.bookingId}
          hotelConfirmationNo={data.hotelConfirmationNo}
          paymentDate={data.paymentDate}
          paymentMode={data.paymentMode}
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
          totalPaid={data.totalPaid}
          room={data.room}
        />

        <ImportantInfoSection />
        <AmenitiesSection />

        <VoucherFooter paymentDate={data.paymentDate} />

        <AdvertisementSection />
      </main>
    </div>
  );
}