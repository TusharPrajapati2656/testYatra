import { useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../common/Header/Header";
import { useCabTicketData } from "./hooks/useCabTicketData";
import TicketToolbar from "./components/TicketToolbar";
import VoucherBrand from "./components/VoucherBrand";
import BookingIdsStrip from "./components/BookingIdsStrip";
import CabTripSection from "./components/CabTripSection";
import CabDriverSection from "./components/CabDriverSection";
import AmountPaidBar from "./components/AmountPaidBar";
import CabInclusionsSection from "./components/CabInclusionsSection";
import ImportantInfoSection from "./components/ImportantInfoSection";
import AdvertisementSection from "./components/AdvertisementSection";
import VoucherFooter from "./components/VoucherFooter";
import "./CabTicket.css";

export default function CabTicket({ cabBooking, cabSearch, rider, confirmation, booking, search, guest, contact, hideHeader = false }) {
  const navigate = useNavigate();
  const printRef = useRef(null);

  const data = useCabTicketData({ cabBooking, cabSearch, rider, confirmation, booking, search, guest, contact });

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleHome = useCallback(() => {
    navigate("/");
  }, [navigate]);

  return (
    <div className="ct-page">
      {!hideHeader && (
        <div className="no-print">
          <Header />
        </div>
      )}

      <TicketToolbar onHome={handleHome} onPrint={handlePrint} />

      <main className="ct-voucher" ref={printRef}>
        <VoucherBrand
          bookingId={data.bookingId}
          cabConfirmationNo={data.cabConfirmationNo}
        />

        <BookingIdsStrip
          bookingId={data.bookingId}
          cabConfirmationNo={data.cabConfirmationNo}
        />

        <CabTripSection trip={data.trip} />

        <CabDriverSection
          cab={data.cab}
          driver={data.driver}
          rider={data.rider}
        />

        <AmountPaidBar
          totalPaid={data.totalPaid}
          paymentMode={data.paymentMode}
        />

        <CabInclusionsSection distance={data.trip.distance} />

        <ImportantInfoSection />

        <AdvertisementSection />

        <VoucherFooter
          paymentDate={data.paymentDate}
          bookingId={data.bookingId}
        />
      </main>
    </div>
  );
}
