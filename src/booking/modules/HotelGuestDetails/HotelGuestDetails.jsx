import { useState, useCallback, useEffect, useRef } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { money } from "../../shared/bookingData";
import Header from "../../../components/common/Header/Header";
import { emptyGst, INSURANCE_PER_NIGHT } from "./constants";
import { useHotelPricing } from "./hooks/useHotelPricing";
import { useCoupon } from "./hooks/useCoupon";
import { useGuestForm } from "./hooks/useGuestForm";
import { useAdditionalGuests } from "./hooks/useAdditionalGuests";

import BookingDetailsCard from "./components/BookingDetailsCard";
import ImportantInfoCard from "./components/ImportantInfoCard";
import WelcomeOfferCard from "./components/WelcomeOfferCard";
import GuestDetailsForm from "./components/GuestDetailsForm";
import SpecialRequestsCard from "./components/SpecialRequestsCard";
import InsuranceCard from "./components/InsuranceCard";
import PriceSummary from "./components/PriceSummary";
import CouponPanel from "./components/CouponPanel";
import TrustBadges from "./components/TrustBadges";
import AddGuestModal from "./components/AddGuestModal";

import "./HotelGuestDetails.css";
import "./styles/booking-overview.css";
import "./styles/guest-form.css";
import "./styles/sidebar.css";

export default function HotelGuestDetails({
  search,
  booking,
  guest,
  setGuest,
  contact,
  setContact,
  promo,
  setPromo,
}) {
  const navigate = useNavigate();

  const [gst, setGst] = useState(emptyGst);
  const [specialRequest, setSpecialRequest] = useState("");
  const [insuranceSelected, setInsuranceSelected] = useState(false);
  const [priceExpanded, setPriceExpanded] = useState(true);
  const [validationAttempt, setValidationAttempt] = useState(0);
  const lastFocusedAttempt = useRef(0);

  const hotel = booking?.hotel ?? null;
  const room = booking?.room || {};
  const nights = booking?.nights || 1;
  const searchData = booking?.searchDetails || search || {};
  const adults = Number(searchData.adults || search?.adults || 2);
  const roomsCount = Number(searchData.rooms || search?.rooms || 1);
  const children = Number(searchData.children || search?.children || 0);

  const guestForm = useGuestForm({ guest, setGuest, contact, setContact });
  const additional = useAdditionalGuests();

  useEffect(() => {
    if (
      !validationAttempt ||
      validationAttempt === lastFocusedAttempt.current ||
      !guestForm.firstInvalidField
    ) {
      return;
    }

    const field = document.getElementById(guestForm.firstInvalidField);
    if (!field) return;

    lastFocusedAttempt.current = validationAttempt;
    field.scrollIntoView({ behavior: "smooth", block: "center" });
    field.focus({ preventScroll: true });
  }, [validationAttempt, guestForm.firstInvalidField]);

  const basePricing = useHotelPricing({
    hotel,
    room,
    nights,
    roomsCount,
    insuranceSelected: false,
    appliedCoupon: null,
  });

  const coupon = useCoupon({
    roomTotal: basePricing.roomTotal,
    setPromo,
  });

  const pricing = useHotelPricing({
    hotel,
    room,
    nights,
    roomsCount,
    insuranceSelected,
    appliedCoupon: coupon.appliedCoupon,
  });

  const continueToPayment = useCallback(() => {
    if (!guestForm.formValid) {
      guestForm.markAllTouched();
      setValidationAttempt((attempt) => attempt + 1);
      return;
    }

    const payload = {
      bookingFor: guestForm.bookingFor,
      primaryGuest: { ...guest },
      contact: { ...contact },
      additionalGuests: additional.additionalGuests,
      gst: gst.enabled ? gst : null,
      specialRequest: specialRequest.trim() || null,
      insurance: insuranceSelected
        ? {
            selected: true,
            fee: pricing.insuranceFee,
            perNight: INSURANCE_PER_NIGHT,
          }
        : null,
      paymentMethod: guestForm.paymentMethod,
      pricing: {
        roomTotal: pricing.roomTotal,
        taxes: pricing.taxes,
        insuranceFee: pricing.insuranceFee,
        couponDiscount: pricing.couponDiscount,
        grandTotal: pricing.grandTotal,
        nights,
        rooms: roomsCount,
      },
      appliedCoupon: coupon.appliedCoupon,
    };

    try {
      sessionStorage.setItem("hotel_guest_checkout", JSON.stringify(payload));
    } catch (err) {
      console.warn("Could not persist checkout payload:", err);
    }
    navigate("/hotel-payment");
  }, [
    guestForm,
    guest,
    contact,
    additional.additionalGuests,
    gst,
    specialRequest,
    insuranceSelected,
    pricing,
    nights,
    roomsCount,
    coupon.appliedCoupon,
    navigate,
  ]);

  if (!hotel) {
    return <Navigate to="/hotels" replace />;
  }

  return (
    <div className="sb-app-bg hgd-page">
      <Header />
      <main className="hgd-layout">
        <div className="hgd-main">
          <BookingDetailsCard
            hotel={hotel}
            room={room}
            nights={nights}
            roomsCount={roomsCount}
            adults={adults}
            children={children}
            checkIn={searchData.checkIn || search?.checkIn}
            checkOut={searchData.checkOut || search?.checkOut}
          />
          <ImportantInfoCard />
          <WelcomeOfferCard />
          <GuestDetailsForm
            guest={guest}
            contact={contact}
            bookingFor={guestForm.bookingFor}
            setBookingFor={guestForm.setBookingFor}
            onGuestChange={guestForm.onGuestChange}
            onContactChange={guestForm.onContactChange}
            handleBlur={guestForm.handleBlur}
            guestError={guestForm.guestError}
            contactError={guestForm.contactError}
            isGuestOk={guestForm.isGuestOk}
            isContactOk={guestForm.isContactOk}
            gst={gst}
            setGst={setGst}
            additionalGuests={additional.additionalGuests}
            removeAdditionalGuest={additional.removeAdditionalGuest}
            openGuestModal={additional.openGuestModal}
          />
          <SpecialRequestsCard
            value={specialRequest}
            onChange={setSpecialRequest}
          />
          <InsuranceCard
            selected={insuranceSelected}
            onToggle={setInsuranceSelected}
            nights={nights}
          />

          <div className="hgd-cta-row">
            <button
              type="button"
              className="hgd-pay-btn"
              onClick={continueToPayment}
            >
              <span>Proceed to Pay {money(pricing.grandTotal)}</span>
              <i className="bi bi-arrow-right-short" />
            </button>
            {!guestForm.formValid && (
              <p className="hgd-form-hint">
                Complete guest &amp; contact details to continue
              </p>
            )}
            <p className="hgd-secure-hint">
              <i className="bi bi-lock-fill" /> You won&apos;t be charged until
              you confirm on the next step
            </p>
          </div>
        </div>

        <aside className="hgd-sidebar">
          <PriceSummary
            expanded={priceExpanded}
            onToggle={() => setPriceExpanded((v) => !v)}
            roomsCount={roomsCount}
            nights={nights}
            roomTotal={pricing.roomTotal}
            taxes={pricing.taxes}
            insuranceSelected={insuranceSelected}
            insuranceFee={pricing.insuranceFee}
            appliedCoupon={coupon.appliedCoupon}
            grandTotal={pricing.grandTotal}
          />
          <CouponPanel
            couponInput={coupon.couponInput}
            couponError={coupon.couponError}
            appliedCoupon={coupon.appliedCoupon}
            onInputChange={coupon.onInputChange}
            onApplyManual={coupon.applyManual}
            onApplyCoupon={coupon.applyCouponObj}
            onRemove={coupon.removeCoupon}
          />
          <TrustBadges />
        </aside>
      </main>

      <AddGuestModal
        open={additional.showGuestModal}
        modalGuest={additional.modalGuest}
        onClose={additional.closeGuestModal}
        onChange={additional.onModalChange}
        onBlur={additional.handleModalBlur}
        fieldError={additional.modalFieldError}
        isFieldValid={additional.isModalFieldValid}
        onSave={additional.saveAdditionalGuest}
      />
    </div>
  );
}
