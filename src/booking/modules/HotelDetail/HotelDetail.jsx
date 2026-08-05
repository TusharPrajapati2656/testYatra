import { useState, useCallback, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "../../../components/common/Header/Header";
import { hotelList } from "../../shared/bookingData";
import { TAX_RATE, FALLBACK_IMAGES } from "./constants";
import { useHotelDetail } from "./hooks/useHotelDetail";
import { useSearchState } from "./hooks/useSearchState";
import HotelHeader from "./components/HotelHeader";
import HotelGallery from "./components/HotelGallery";
import NavTabs from "./components/NavTabs";
import OverviewSection from "./components/OverviewSection";
import BookingSidebar from "./components/BookingSidebar";
import RoomsSection from "./components/RoomsSection";
import LocationSection from "./components/LocationSection";
import RulesSection from "./components/RulesSection";
import ReviewsSection from "./components/ReviewsSection";
import SimilarSection from "./components/SimilarSection";
import DetailModal from "./components/DetailModal";
import "./HotelDetail.css";

export default function HotelDetail({ hotelSearch, setHotelBooking }) {
  const { code } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [activeModal, setActiveModal] = useState(null);
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  const search = useSearchState(hotelSearch);
  const detail = useHotelDetail(code, search.currentSearch.city);

  const hotelRooms = detail.hotel?.rooms?.length ? detail.hotel.rooms : [];
  const selectedRoom = hotelRooms[detail.selectedRoomIndex] ||
    hotelRooms[0] || {
      price: detail.hotel?.price || 0,
      name: "Standard Room",
      refundable: true,
    };

  const similarProperties = useMemo(
    () =>
      Array.isArray(hotelList)
        ? hotelList
            .filter((h) => String(h?.id) !== String(detail.hotel?.id))
            .slice(0, 3)
        : [],
    [detail.hotel?.id],
  );

  const handleProceedToBooking = useCallback(
    (overrideRoom) => {
      if (!detail.hotel) return;
      const roomToBook =
        overrideRoom ||
        hotelRooms[detail.selectedRoomIndex] ||
        hotelRooms[0] ||
        {};
      const base = roomToBook.price || detail.hotel.price || 0;
      const totalRoomCost = base * search.nights;
      const estimatedTaxes = Math.round(totalRoomCost * TAX_RATE);

      const payload = {
        hotel: {
          ...detail.hotel,
          bookingCode: roomToBook.id || "default-room",
          room: roomToBook.name || "Standard Room",
          price: base,
          totalRoomCost,
          estimatedTaxes,
          grandTotal: totalRoomCost + estimatedTaxes,
          images: detail.hotel.images || [],
        },
        room: { ...roomToBook, bookingCode: roomToBook.id || "default-room" },
        nights: search.nights,
        searchDetails: search.currentSearch,
      };

      setHotelBooking?.(payload);
      sessionStorage.setItem("active_hotel_booking", JSON.stringify(payload));
      navigate("/hotel-guest-details");
    },
    [
      detail.hotel,
      detail.selectedRoomIndex,
      hotelRooms,
      search,
      setHotelBooking,
      navigate,
    ],
  );

  const onSimilarNavigate = useCallback(
    (sim) => {
      sessionStorage.setItem(`hotel-result:${sim.id}`, JSON.stringify(sim));
      navigate(`/hotels/${sim.id}`);
    },
    [navigate],
  );

  if (detail.loading || !detail.hotel) {
    return (
      <div className="sb-app-bg">
        <Header />
        <div className="sb-hd-loader">
          <i className="bi bi-arrow-repeat sb-spin" />
          <p>Loading hotel details...</p>
        </div>
      </div>
    );
  }

  const hotel = detail.hotel;
  const images = hotel.images?.length > 0 ? hotel.images : FALLBACK_IMAGES;
  const show = (tab) => activeTab === tab || activeTab === "all";

  return (
    <div className="sb-app-bg sb-hotel-bg">
      <Header />
      <main className="sb-hd-wrap">
        <HotelHeader hotel={hotel} onBack={() => navigate(-1)} />

        <div className="sb-hd-main-layout">
          <div className="sb-hd-content-left">
            <HotelGallery
              images={images}
              activeImage={detail.activeImage}
              onSelect={detail.setActiveImage}
            />
            <NavTabs activeTab={activeTab} onChange={setActiveTab} />

            {show("overview") && (
              <OverviewSection
                hotel={hotel}
                isDescExpanded={isDescExpanded}
                onToggleDesc={() => setIsDescExpanded((v) => !v)}
                onOpenModal={setActiveModal}
              />
            )}

            {show("rooms") && (
              <RoomsSection
                hotelRooms={hotelRooms}
                selectedRoomIndex={detail.selectedRoomIndex}
                setSelectedRoomIndex={detail.setSelectedRoomIndex}
                nights={search.nights}
                onBook={handleProceedToBooking}
              />
            )}
            {show("location") && <LocationSection hotel={hotel} />}
            {show("rules") && <RulesSection hotel={hotel} />}
            {show("reviews") && <ReviewsSection hotel={hotel} />}
            {show("similar") && (
              <SimilarSection
                hotel={hotel}
                similar={similarProperties}
                onNavigate={onSimilarNavigate}
              />
            )}
          </div>

            <BookingSidebar
              hotelRooms={hotelRooms}
              selectedRoomIndex={detail.selectedRoomIndex}
              setSelectedRoomIndex={detail.setSelectedRoomIndex}
              selectedRoom={selectedRoom}
              nights={search.nights}
              currentSearch={search.currentSearch}
              activeCalendar={search.activeCalendar}
              setActiveCalendar={search.setActiveCalendar}
              calendarRef={search.calendarRef}
              handleDateSelect={search.handleDateSelect}
              handleGuestChange={search.handleGuestChange}
              onBook={handleProceedToBooking}
            />
        </div>
      </main>

      {activeModal === "highlights" && (
        <DetailModal
          title="Property Highlights"
          items={hotel.highlights}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === "activities" && (
        <DetailModal
          title="Activities & Attractions"
          items={hotel.activities}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
}
