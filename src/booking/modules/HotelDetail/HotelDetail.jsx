import { useRef, useState, useCallback, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CompactHotelSearchBar from "../HotelResults/CompactHotelSearchBar";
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
import DiningSection from "./components/DiningSection";
import LocationSection from "./components/LocationSection";
import RulesSection from "./components/RulesSection";
import PrivacyPoliciesSection from "./components/PrivacyPoliciesSection";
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

  const handleSearchSubmit = useCallback(
    (newSearch) => {
      const newCity = (newSearch.destination || newSearch.city || "")
        .toLowerCase()
        .trim();
      const currentCity = (
        search.currentSearch.city ||
        detail.hotel?.location ||
        ""
      )
        .toLowerCase()
        .trim();

      const isCityChanged = Boolean(
        newCity &&
        !currentCity.includes(newCity) &&
        !newCity.includes(currentCity),
      );

      if (isCityChanged) {
        const params = new URLSearchParams({
          city: newSearch.destination || newSearch.city || "Mumbai",
          checkIn: newSearch.checkInDate || newSearch.checkIn || "2026-06-01",
          checkOut:
            newSearch.checkOutDate || newSearch.checkOut || "2026-06-03",
          rooms: newSearch.rooms || 1,
          guests: newSearch.guests || 2,
        }).toString();
        navigate(`/hotel-search-results?${params}`);
      } else {
        search.updateSearchState({
          city: search.currentSearch.city,
          checkIn: newSearch.checkInDate || newSearch.checkIn,
          checkOut: newSearch.checkOutDate || newSearch.checkOut,
          rooms: newSearch.rooms,
          guests: newSearch.guests,
          adults: newSearch.adults || newSearch.guests,
        });
      }
    },
    [navigate, search, detail.hotel],
  );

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

  const heroRef = useRef(null);
  const [showStickyNav, setShowStickyNav] = useState(false);

  // Smooth scroll handler when tabs are clicked
  const handleTabChange = useCallback((tabId) => {
    setActiveTab(tabId);
    const targetElement =
      document.getElementById(`section-${tabId}`) ||
      document.getElementById(tabId);
    if (targetElement) {
      const yOffset = -120;
      const y =
        targetElement.getBoundingClientRect().top +
        window.pageYOffset +
        yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }, []);

  // Scroll spy observer to highlight active tab and trigger sticky NavTabs
  useEffect(() => {
    const sectionIds = [
      "overview",
      "dining",
      "rooms",
      "location",
      "rules",
      "privacy-policies",
      "reviews",
      "similar",
    ];

    const handleScroll = () => {
      // Toggle fixed NavTabs visibility: stays active after hero section till top of footer
      if (heroRef.current) {
        const heroRect = heroRef.current.getBoundingClientRect();
        const isPastHero = heroRect.bottom <= 120;

        const footerEl =
          document.querySelector("footer") ||
          document.querySelector(".footer-container") ||
          document.querySelector(".sb-footer") ||
          document.querySelector(".footer");

        let isBeforeFooter = true;
        if (footerEl) {
          const footerRect = footerEl.getBoundingClientRect();
          isBeforeFooter = footerRect.top > 120;
        } else {
          const distanceToBottom =
            document.documentElement.scrollHeight -
            (window.scrollY + window.innerHeight);
          isBeforeFooter = distanceToBottom > 150;
        }

        setShowStickyNav(isPastHero && isBeforeFooter);
      }

      // Scroll spy active tab highlighting
      const scrollPosition = window.scrollY + 160;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const id = sectionIds[i];
        const section =
          document.getElementById(`section-${id}`) ||
          document.getElementById(id);
        if (section) {
          if (scrollPosition >= section.offsetTop) {
            setActiveTab(id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const hotel = detail.hotel;
  const images = hotel?.images?.length > 0 ? hotel.images : FALLBACK_IMAGES;

  const initialSearchData = useMemo(
    () => ({
      ...search.currentSearch,
      destination: hotel?.name || search.currentSearch.city,
      city: hotel?.name || search.currentSearch.city,
    }),
    [search.currentSearch, hotel?.name],
  );

  if (detail.loading || !hotel) {
    return (
      <div className="sb-app-bg">
        <CompactHotelSearchBar
          initialSearch={search.currentSearch}
          onSearch={handleSearchSubmit}
        />
        <div className="sb-hd-loader">
          <i className="bi bi-arrow-repeat sb-spin" />
          <p>Loading hotel details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sb-app-bg sb-hotel-bg">
      <CompactHotelSearchBar
        initialSearch={initialSearchData}
        onSearch={handleSearchSubmit}
      />

      {/* Fixed Sticky Section Navigation Tabs (Shows when hero section passes) */}
      <NavTabs
        activeTab={activeTab}
        onChange={handleTabChange}
        isVisible={showStickyNav}
      />

      <main className="sb-hd-wrap">
        <div className="sb-hd-hero-layout" ref={heroRef}>
          <HotelHeader hotel={hotel} />

          <div className="sb-hd-hero-left">
            <HotelGallery
              images={images}
              activeImage={detail.activeImage}
              onSelect={detail.setActiveImage}
            />
            <section
              id="section-overview"
              className="sb-hd-section-block sb-hd-overview-hero-block"
            >
              <OverviewSection
                hotel={hotel}
                isDescExpanded={isDescExpanded}
                onToggleDesc={() => setIsDescExpanded((v) => !v)}
                onOpenModal={setActiveModal}
              />
            </section>
          </div>

          <BookingSidebar
            selectedRoom={selectedRoom}
            nights={search.nights}
            onBook={handleProceedToBooking}
            onNavigateToRooms={() => handleTabChange("rooms")}
          />
        </div>

        <div className="sb-hd-sections-wrapper">
          <section id="section-dining" className="sb-hd-section-block">
            <DiningSection hotel={hotel} />
          </section>

          <RoomsSection
            hotelRooms={hotelRooms}
            selectedRoomIndex={detail.selectedRoomIndex}
            setSelectedRoomIndex={detail.setSelectedRoomIndex}
            nights={search.nights}
            onBook={handleProceedToBooking}
          />

          <LocationSection hotel={hotel} />

          <section
            id="section-privacy-policies"
            className="sb-hd-section-block"
          >
            <PrivacyPoliciesSection hotel={hotel} />
          </section>

          <section id="section-rules" className="sb-hd-section-block">
            <RulesSection hotel={hotel} />
          </section>

          <ReviewsSection hotel={hotel} />

          <SimilarSection
            hotel={hotel}
            similar={similarProperties}
            onNavigate={onSimilarNavigate}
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
