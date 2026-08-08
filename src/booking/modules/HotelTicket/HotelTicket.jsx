import { useRef, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../components/common/Header/Header";
import { useHotelTicketData } from "./hooks/useHotelTicketData";
import TicketToolbar from "./components/TicketToolbar";
import DocumentActions from "./components/DocumentActions";
import VoucherBrand from "./components/VoucherBrand";
import HotelStaySection from "./components/HotelStaySection";
import GuestAmountRoom from "./components/GuestAmountRoom";
import PriceBreakdown from "./components/PriceBreakdown";
import BookingSummary from "./components/BookingSummary";
import ImportantInfoSection from "./components/ImportantInfoSection";
import AmenitiesSection from "./components/AmenitiesSection";
import HotelPrivacySection from "./components/HotelPrivacySection";
import TermsSection from "./components/TermsSection";
import AdvertisementSection from "./components/AdvertisementSection";
import VoucherFooter from "./components/VoucherFooter";
import "./HotelTicket.css";

/**
 * Compact voucher / invoice layout:
 * 1. Brand + IDs + QR
 * 2. Hotel + dates
 * 3. Guest | Room | Occupancy
 * 4. Price (with total)
 * 5. Policy strip
 * 6. Secondary info (voucher only)
 * 7. Terms + footer
 */
export default function HotelTicket({
  booking,
  search,
  guest,
  contact,
  initialViewMode = "customer",
  showAgentToggle = true,
}) {
  const navigate = useNavigate();
  const printRef = useRef(null);
  const [docType, setDocType] = useState("voucher");
  const [viewMode, setViewMode] = useState(initialViewMode);

  const data = useHotelTicketData({
    booking,
    search,
    guest,
    contact,
    viewMode,
  });

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleHome = useCallback(() => {
    navigate("/");
  }, [navigate]);

  const actionProps = {
    docType,
    bookingId: data.bookingId,
    voucherNo: data.voucherNo,
    invoiceNo: data.invoiceNo,
    customerName: data.customerName,
    leadGuestName: data.leadGuestName,
    hotelName: data.hotel.name,
    checkInDate: data.checkInDate,
    totalPaid: data.totalPaid,
    guestPhone: data.guestPhone,
    guestEmail: data.guestEmail,
    onPrint: handlePrint,
  };

  if (data.isLoading) {
    return (
      <div className="ht-page">
        <div className="no-print">
          <Header />
        </div>
        <div className="ht-state ht-state--loading" role="status">
          <div className="ht-spinner" aria-hidden="true" />
          <p>Preparing your {docType}…</p>
        </div>
      </div>
    );
  }

  if (data.error && !data.bookingId) {
    return (
      <div className="ht-page">
        <div className="no-print">
          <Header />
        </div>
        <div className="ht-state ht-state--error" role="alert">
          <i className="bi bi-exclamation-octagon" aria-hidden="true" />
          <p>{data.error}</p>
          <button
            type="button"
            className="ht-btn ht-btn--primary"
            onClick={handleHome}
          >
            Go home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ht-page">
      <div className="no-print">
        <Header />
      </div>

      <TicketToolbar
        onHome={handleHome}
        onPrint={handlePrint}
        docType={docType}
        onDocTypeChange={setDocType}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        showAgentToggle={showAgentToggle}
        actions={<DocumentActions {...actionProps} compact />}
      />

      <main
        className={`ht-voucher ${docType === "invoice" ? "ht-voucher--invoice" : ""}`}
        ref={printRef}
        data-view={viewMode}
        data-doc={docType}
      >
        {docType === "invoice" && (
          <div className="ht-doc-title">
            <h2>Tax Invoice</h2>
            <span>Original for recipient</span>
          </div>
        )}

        {/* 1. Identity */}
        <VoucherBrand
          bookingId={data.bookingId}
          hotelConfirmationNo={data.hotelConfirmationNo}
          voucherNo={data.voucherNo}
          invoiceNo={data.invoiceNo}
          docType={docType}
          bookingDate={data.bookingDate}
          bookingStatus={data.bookingStatus}
          qrUrl={data.qrUrl}
        />

        {/* 2. Stay */}
        <HotelStaySection
          hotel={data.hotel}
          hotelImage={data.hotelImage}
          hotelAddress={data.hotelAddress}
          hotelPhone={data.hotelPhone}
          hotelEmail={data.hotelEmail}
          checkInDate={data.checkInDate}
          checkOutDate={data.checkOutDate}
          nights={data.nights}
        />

        {/* 3. Guest / Room / Occupancy */}
        <GuestAmountRoom
          primaryGuest={data.primaryGuest}
          leadGuestName={data.leadGuestName}
          customerName={data.customerName}
          occupancyLabel={data.occupancyLabel}
          additionalGuests={data.additionalGuests}
          room={data.room}
          confirmationStatus={data.confirmationStatus}
          emergencyContact={data.emergencyContact}
        />

        {/* 4. Price (includes total — no separate amount bar) */}
        <PriceBreakdown
          pricing={data.pricing}
          paymentMode={data.paymentMode}
          viewMode={viewMode}
          gst={data.gst}
        />

        {/* 5. Policies */}
        <BookingSummary
          supplierName={data.supplierName}
          specialRequests={data.specialRequests}
          cancellationPolicy={data.cancellationPolicy}
          viewMode={viewMode}
        />

        {/* 6. Secondary (voucher only) */}
        {docType === "voucher" && (
          <>
            <ImportantInfoSection />
            <AmenitiesSection />
            <HotelPrivacySection hotel={data.hotel} />
          </>
        )}

        <TermsSection terms={data.terms} />

        {docType === "voucher" && <AdvertisementSection />}
        <VoucherFooter paymentDate={data.paymentDate} />
      </main>
    </div>
  );
}
