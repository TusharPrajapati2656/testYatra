import React, { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import Header from "../../../components/common/Header/Header";
import api from "../../../services/api";
import { money, defaultHotelSearch, hotelList } from "../../shared/bookingData";
import Calendar from "../../../components/SearchBar/common/SearchFields/Calendar"; // Adjust path if needed
import "./HotelDetail.css";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1564501049412-1110595514f7?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
];

// Reusable Custom Dropdown Component
function CustomDropdown({ value, options, onChange, icon, placeholder = "Select option" }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`sb-custom-dropdown ${isOpen ? "is-open" : ""}`} ref={dropdownRef}>
      <button
        type="button"
        className="sb-dropdown-trigger"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        <span className="sb-dropdown-label">
          {icon && <i className={`bi ${icon} sb-dropdown-icon`} />}
          <span className="sb-dropdown-text">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <i className={`bi bi-chevron-down sb-dropdown-arrow ${isOpen ? "sb-arrow-rotate" : ""}`} />
      </button>

      {isOpen && (
        <ul className="sb-dropdown-menu">
          {options.map((option) => (
            <li
              key={option.value}
              className={`sb-dropdown-item ${option.value === value ? "is-selected" : ""}`}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
            >
              <div className="sb-dropdown-item-content">
                <span className="sb-dropdown-item-title">{option.label}</span>
                {option.sublabel && (
                  <span className="sb-dropdown-item-sub">{option.sublabel}</span>
                )}
              </div>
              {option.value === value && <i className="bi bi-check2 sb-check-icon" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DetailModal({ title, items, onClose }) {
  if (!items || !Array.isArray(items) || items.length === 0) return null;

  return (
    <div className="sb-hd-modal-overlay" onClick={onClose}>
      <div className="sb-hd-modal-content" onClick={(e) => e.stopPropagation()}>
        <header className="sb-hd-modal-header">
          <h3>{title}</h3>
          <button
            type="button"
            className="sb-hd-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <i className="bi bi-x-lg" />
          </button>
        </header>
        <div className="sb-hd-modal-body">
          <ul className="sb-hd-modal-list">
            {items.map((item, index) => (
              <li key={index} className="sb-hd-modal-item">
                {item?.image && (
                  <img
                    src={item.image}
                    alt={item.title || item.name || "Feature preview"}
                    className="sb-hd-modal-img"
                  />
                )}
                <div className="sb-hd-modal-info">
                  <h4>{item?.title || item?.name || "Highlight"}</h4>
                  {item?.description && <p>{item.description}</p>}
                  {item?.distance && (
                    <span className="sb-hd-dist">{item.distance} away</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function HotelDetail({ hotelSearch, setHotelBooking }) {
  const { code } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState("overview");
  const [activeModal, setActiveModal] = useState(null);
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  // Calendar Popover State
  const [activeCalendar, setActiveCalendar] = useState(null); // 'checkIn' | 'checkOut' | null
  const calendarRef = useRef(null);

  const [searchState, setSearchState] = useState(() => {
    return location.state || hotelSearch || defaultHotelSearch || {};
  });

  const currentSearch = useMemo(
    () => ({
      city: searchState.city || searchState.destination || "Mumbai",
      checkIn: searchState.checkIn || searchState.checkInDate || "2026-08-10",
      checkOut:
        searchState.checkOut || searchState.checkOutDate || "2026-08-12",
      adults: Number(searchState.adults || searchState.guests || 2),
      rooms: Number(searchState.rooms || 1),
    }),
    [searchState],
  );

  const getCachedHotel = (hotelCode) => {
    try {
      const cached = sessionStorage.getItem(`hotel-result:${hotelCode}`);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  };

  const [hotel, setHotel] = useState(() => getCachedHotel(code));
  const [loading, setLoading] = useState(!hotel);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedRoomIndex, setSelectedRoomIndex] = useState(0);

  const calculateNights = (inDate, outDate) => {
    if (!inDate || !outDate) return 1;
    const diff = new Date(outDate) - new Date(inDate);
    const calculated = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return calculated > 0 ? calculated : 1;
  };

  const [nights, setNights] = useState(() =>
    calculateNights(currentSearch.checkIn, currentSearch.checkOut),
  );

  useEffect(() => {
    const handleClickOutsideCalendar = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setActiveCalendar(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutsideCalendar);
    return () => document.removeEventListener("mousedown", handleClickOutsideCalendar);
  }, []);

  useEffect(() => {
    let isSubscribed = true;

    const hydratePropertyData = (primary = {}, fallback = {}) => {
      const city = primary.cityName || fallback?.city || currentSearch.city;
      const basePrice = primary.price || fallback?.price || 6499;

      const defaultRooms = [
        {
          id: "rm-deluxe-king",
          name: "Deluxe King Room with Ocean View",
          mealType: "Breakfast Included",
          price: basePrice,
          refundable: true,
          bedType: "1 King Size Bed",
          maxGuests: 2,
          size: "380 sq.ft",
          perks: [
            "Free High-Speed Wi-Fi",
            "Express Check-In",
            "Complimentary Welcome Drinks",
            "City & Sea View Balcony",
          ],
        },
        {
          id: "rm-exec-suite",
          name: "Executive Suite with Private Jacuzzi",
          mealType: "Breakfast & Dinner Included",
          price: Math.round(basePrice * 1.45),
          refundable: true,
          bedType: "1 Super King Bed + Living Area",
          maxGuests: 3,
          size: "580 sq.ft",
          perks: [
            "Executive Lounge Access",
            "Free Airport Pickup",
            "Private Jacuzzi",
            "Late Check-out until 2:00 PM",
          ],
        },
        {
          id: "rm-presidential",
          name: "Presidential Two-Bedroom Suite",
          mealType: "All Meals Included (Full Board)",
          price: Math.round(basePrice * 2.2),
          refundable: true,
          bedType: "2 King Beds + Dining Area",
          maxGuests: 4,
          size: "920 sq.ft",
          perks: [
            "Dedicated 24/7 Butler Service",
            "Free Spa Massage for 2",
            "Luxury Airport Transfer",
            "Private Terrace",
          ],
        },
      ];

      if (isSubscribed) {
        setHotel({
          id: code,
          name:
            primary.name || fallback?.name || "The Grand Palatial Resort & Spa",
          city: city,
          address:
            primary.address ||
            fallback?.address ||
            fallback?.location ||
            `124 Beachfront Avenue, Near Marine Drive, ${city}`,
          stars:
            Number.parseInt(
              primary.starRating || fallback?.starRating || fallback?.stars,
              10,
            ) || 5,
          rating: fallback?.rating || primary.rating || 4.7,
          reviewCount: fallback?.reviewCount || 1280,
          price: basePrice,
          images:
            primary.images && primary.images.length > 0
              ? primary.images
              : fallback?.imageUrl
                ? [fallback.imageUrl, ...FALLBACK_IMAGES.slice(1)]
                : FALLBACK_IMAGES,
          description:
            primary.description ||
            `Welcome to ${primary.name || fallback?.name || "our sanctuary"}, where luxury meets coastal tranquility. Located in the heart of ${city}, our 5-star resort features state-of-the-art wellness centers, fine dining options, infinity rooftop pools, and premium suite accommodations designed for leisure and business travelers alike. Experience unmatched hospitality with personalized concierge services, curated culinary delights, and direct access to pristine surroundings.`,
          amenities: primary.amenities ||
            fallback?.amenities || [
              "Free High-Speed Wi-Fi (500 Mbps)",
              "Infinity Rooftop Swimming Pool",
              "24/7 Health & Fitness Center",
              "Full-Service Spa & Sauna",
              "Multi-Cuisine Buffet Restaurant",
              "Complimentary Airport Shuttle",
              "24-Hour Room Service & Concierge",
              "Valet Parking & EV Charging Station",
            ],
          highlights: primary.highlights || [
            {
              title: "Temperature-Controlled Infinity Pool",
              description:
                "Overlooking the breathtaking city skyline and coastline with a pool deck bar.",
              image:
                "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=600&q=80",
            },
            {
              title: "Michelin Star Dining",
              description:
                "Experience curated global gastronomic experiences prepared by renowned master chefs.",
              image:
                "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
            },
            {
              title: "Holistic Wellness Spa",
              description:
                "Rejuvenate with traditional Ayurvedic treatments, steam baths, and aromatherapy sessions.",
              image:
                "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80",
            },
          ],
          activities: primary.activities || [
            {
              title: "Guided Sunrise Yoga",
              description:
                "Daily beachside yoga and meditation classes conducted by certified instructors.",
              distance: "On-site",
              image:
                "https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=600&q=80",
            },
            {
              title: "Heritage City Walking Tour",
              description:
                "Explore nearby historic monuments, local spice markets, and art galleries.",
              distance: "1.5 km",
              image:
                "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=600&q=80",
            },
            {
              title: "Private Sunset Yacht Cruise",
              description:
                "Exclusive evening catamaran sailing trips with refreshments and live acoustic music.",
              distance: "3.0 km",
              image:
                "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80",
            },
          ],
          dining: primary.dining || [
            {
              name: "Saffron Bay Fine Dine",
              cuisine: "Authentic Indian & Contemporary Asian",
              timing: "07:00 AM - 11:30 PM",
            },
            {
              name: "The Sky Deck Lounge",
              cuisine: "Craft Cocktails & Mediterranean Tapas",
              timing: "04:00 PM - 01:30 AM",
            },
            {
              name: "Artisan Bakery & Cafe",
              cuisine: "Gourmet Coffees, Pastries & Light Snacks",
              timing: "24 Hours Open",
            },
          ],
          guestPhotos: primary.guestPhotos || [
            "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=400&q=80",
          ],
          policies: primary.policies || [
            "Standard Check-in time: 2:00 PM | Standard Check-out time: 11:00 AM",
            "Couples welcome! Unmarried couples allowed with valid government-issued photo ID.",
            "Accepted IDs: Aadhaar Card, Passport, Driving License, Voter ID (PAN Card not accepted).",
            "Child Policy: Children up to 6 years stay free using existing bedding.",
            "Pets Policy: Pets are strictly not allowed inside property premises.",
          ],
          reviewCategories: primary.reviewCategories || {
            cleanliness: 4.9,
            location: 4.8,
            service: 4.7,
            valueForMoney: 4.5,
          },
          reviews: primary.reviews || [
            {
              id: 1,
              author: "Rajesh K. Sharma",
              rating: 5.0,
              date: "July 2026",
              comment:
                "Exceptional luxury experience! The check-in was seamless, the room view was mesmerizing, and the rooftop infinity pool made our stay unforgettable.",
            },
            {
              id: 2,
              author: "Sneha Mukherjee",
              rating: 4.8,
              date: "June 2026",
              comment:
                "Stayed with family for 3 nights. The breakfast buffet spread was massive with live counters. Room cleaning was top notch and staff was extremely courteous.",
            },
            {
              id: 3,
              author: "David Miller",
              rating: 4.6,
              date: "May 2026",
              comment:
                "Great location for business trips. Fast Wi-Fi, quiet rooms, and prompt room service. Will definitely book again when in town.",
            },
          ],
          rooms:
            primary.rooms && primary.rooms.length > 0
              ? primary.rooms
              : defaultRooms,
        });
      }
    };

    const fetchDetails = async () => {
      const baseHotel = getCachedHotel(code);

      try {
        const { data } = await api.get("/api/hotels/details", {
          params: { hotelCode: code },
        });
        if (isSubscribed && data) {
          hydratePropertyData(data, baseHotel);
        }
      } catch (e) {
        if (isSubscribed) {
          const staticMatch =
            hotelList && Array.isArray(hotelList)
              ? hotelList.find((h) => String(h.id) === String(code)) ||
                hotelList[0]
              : null;
          hydratePropertyData({}, baseHotel || staticMatch || {});
        }
      } finally {
        if (isSubscribed) setLoading(false);
      }
    };

    fetchDetails();

    return () => {
      isSubscribed = false;
    };
  }, [code, currentSearch.city]);

  const handleDateSelect = (field, dateStr) => {
    const updated = { ...searchState, [field]: dateStr };
    setSearchState(updated);
    setActiveCalendar(null);

    const checkIn = field === "checkIn" ? dateStr : currentSearch.checkIn;
    const checkOut = field === "checkOut" ? dateStr : currentSearch.checkOut;
    setNights(calculateNights(checkIn, checkOut));
  };

  const handleGuestChange = (val) => {
    setSearchState((prev) => ({ ...prev, adults: val }));
  };

  const handleProceedToBooking = (overrideRoom) => {
    if (!hotel) return;
    const roomList = hotel.rooms || [];
    const roomToBook =
      overrideRoom || roomList[selectedRoomIndex] || roomList[0] || {};
    const baseRoomPrice = roomToBook.price || hotel.price || 0;
    const totalRoomCost = baseRoomPrice * nights;
    const estimatedTaxes = Math.round(totalRoomCost * 0.12);
    const grandTotal = totalRoomCost + estimatedTaxes;

    const bookingPayload = {
      hotel: {
        ...hotel,
        bookingCode: roomToBook.id || "default-room",
        room: roomToBook.name || "Standard Room",
        price: baseRoomPrice,
        totalRoomCost,
        estimatedTaxes,
        grandTotal,
        images: hotel.images || [],
      },
      room: { ...roomToBook, bookingCode: roomToBook.id || "default-room" },
      nights,
      searchDetails: currentSearch,
    };

    if (setHotelBooking) {
      setHotelBooking(bookingPayload);
    }
    sessionStorage.setItem(
      "active_hotel_booking",
      JSON.stringify(bookingPayload),
    );
    navigate("/hotel-guest-details");
  };

  if (loading || !hotel) {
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

  const hotelImages =
    hotel.images && hotel.images.length > 0 ? hotel.images : FALLBACK_IMAGES;
  const currentMainImage = hotelImages[activeImage] || hotelImages[0];

  const hotelRooms = hotel.rooms && hotel.rooms.length > 0 ? hotel.rooms : [];
  const selectedRoom = hotelRooms[selectedRoomIndex] ||
    hotelRooms[0] || {
      price: hotel.price || 0,
      name: "Standard Room",
      refundable: true,
    };

  const totalBasePrice = (selectedRoom.price || 0) * nights;
  const estimatedTax = Math.round(totalBasePrice * 0.12);
  const grandTotalPrice = totalBasePrice + estimatedTax;

  const similarProperties = Array.isArray(hotelList)
    ? hotelList.filter((h) => String(h?.id) !== String(hotel.id)).slice(0, 3)
    : [];

  const roomOptions = hotelRooms.map((r, idx) => ({
    value: idx,
    label: r.name,
    sublabel: `${money(r.price)} / night`,
  }));

  const guestOptions = [
    { value: 1, label: "1 Adult Guest" },
    { value: 2, label: "2 Adult Guests" },
    { value: 3, label: "3 Adult Guests" },
    { value: 4, label: "4 Adult Guests" },
  ];

  const formatDateLabel = (isoDate) => {
    if (!isoDate) return "Select Date";
    const dateObj = new Date(`${isoDate}T00:00:00`);
    return dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="sb-app-bg sb-hotel-bg">
      <Header />

      <main className="sb-hd-wrap">
        <button
          type="button"
          className="sb-hd-back"
          onClick={() => navigate(-1)}
        >
          <i className="bi bi-arrow-left" /> Back to Search Results
        </button>

        <header className="sb-hd-header-meta">
          <h1>{hotel.name}</h1>
          <div className="sb-hd-rating-header">
            <span className="sb-hd-rating-badge">
              <i className="bi bi-star-fill" /> {hotel.rating || 4.5}
            </span>
            <b>Excellent</b>
            <small>{hotel.reviewCount || 0} Verified Ratings</small>
          </div>
        </header>

        <section className="sb-hd-gallery" aria-label="Hotel Image Gallery">
          <div
            className="sb-hd-gallery-main"
            style={{ backgroundImage: `url(${currentMainImage})` }}
          />
          <div className="sb-hd-gallery-thumbs">
            {hotelImages.map((img, i) => (
              <button
                key={i}
                type="button"
                className={
                  i === activeImage
                    ? "sb-hd-thumb sb-hd-thumb-active"
                    : "sb-hd-thumb"
                }
                style={{ backgroundImage: `url(${img})` }}
                onClick={() => setActiveImage(i)}
                aria-label={`View photo ${i + 1}`}
              />
            ))}
          </div>
        </section>

        <nav className="sb-hd-nav-tabs">
          {[
            ["overview", "Overview"],
            ["rooms", "Rooms & Rates"],
            ["location", "Location"],
            ["rules", "Property Rules & Photos"],
            ["reviews", "User Reviews"],
            ["similar", "Similar Properties"],
          ].map(([tabKey, label]) => (
            <button
              key={tabKey}
              type="button"
              className={activeTab === tabKey ? "active" : ""}
              onClick={() => setActiveTab(tabKey)}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* SECTION 1: OVERVIEW WITH RIGHT DETAIL PANEL */}
        {(activeTab === "overview" || activeTab === "all") && (
          <section className="sb-hd-overview-container" id="overview">
            {/* Overview Main Section */}
            <div className="sb-hd-overview-main">
              <article className="sb-hd-block sb-hd-hero-card">
                <div className="sb-hd-block-header">
                  <span className="sb-hd-section-badge">Welcome</span>
                  <h3>Property Overview</h3>
                </div>
                <p
                  className={`sb-hd-desc ${
                    isDescExpanded ? "sb-hd-desc-expanded" : ""
                  }`}
                >
                  {hotel.description}
                </p>
                <button
                  type="button"
                  className="sb-hd-readmore-btn"
                  onClick={() => setIsDescExpanded(!isDescExpanded)}
                >
                  {isDescExpanded ? "Show Less" : "Read Full Story"}{" "}
                  <i
                    className={`bi bi-chevron-${isDescExpanded ? "up" : "down"}`}
                  />
                </button>
              </article>

              <div className="sb-hd-perks-banner">
                <div className="sb-hd-perk-item">
                  <i className="bi bi-shield-check" />
                  <div>
                    <strong>Verified Luxury</strong>
                    <small>5-Star Hospitality Standard</small>
                  </div>
                </div>
                <div className="sb-hd-perk-item">
                  <i className="bi bi-geo-alt" />
                  <div>
                    <strong>Prime Location</strong>
                    <small>Heart of {hotel.city}</small>
                  </div>
                </div>
                <div className="sb-hd-perk-item">
                  <i className="bi bi-award" />
                  <div>
                    <strong>Top Rated Choice</strong>
                    <small>Over 1,000+ Guest Reviews</small>
                  </div>
                </div>
              </div>

              <div className="sb-hd-grid-2">
                <div
                  className="sb-hd-interactive-card sb-hd-card-highlight"
                  onClick={() => setActiveModal("highlights")}
                  role="button"
                  tabIndex={0}
                >
                  <div className="sb-hd-card-head">
                    <h3>
                      <i className="bi bi-stars" /> Property Highlights
                    </h3>
                    <span className="sb-hd-link">
                      Explore All <i className="bi bi-arrow-right-short" />
                    </span>
                  </div>
                  <p>
                    Experience infinity pools, Michelin dining, and full-service
                    spa sanctuaries.
                  </p>
                  <div className="sb-hd-tags-preview">
                    {hotel.highlights?.map((h, idx) => (
                      <span key={idx} className="sb-hd-pill">
                        <i className="bi bi-sparkles" /> {h.title}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  className="sb-hd-interactive-card sb-hd-card-activities"
                  onClick={() => setActiveModal("activities")}
                  role="button"
                  tabIndex={0}
                >
                  <div className="sb-hd-card-glow" />
                  <div className="sb-hd-card-head">
                    <h3>
                      <i className="bi bi-compass" /> Activities & Experiences
                    </h3>
                    <span className="sb-hd-link">
                      Explore All <i className="bi bi-arrow-right-short" />
                    </span>
                  </div>
                  <p>
                    Curated experiences from sunrise yoga sessions to sunset
                    yacht cruises.
                  </p>
                  <div className="sb-hd-tags-preview">
                    {hotel.activities?.map((a, idx) => (
                      <span key={idx} className="sb-hd-pill">
                        <i className="bi bi-pin-map" /> {a.title}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <article className="sb-hd-block">
                <div className="sb-hd-block-header">
                  <span className="sb-hd-section-badge">Comforts</span>
                  <h3>Key Amenities</h3>
                </div>
                <div className="sb-hotel-amenities">
                  {hotel.amenities?.map((item) => (
                    <span key={item} className="sb-amenity-chip">
                      <i className="bi bi-check-circle-fill" /> {item}
                    </span>
                  ))}
                </div>
              </article>

              <article className="sb-hd-block">
                <div className="sb-hd-block-header">
                  <span className="sb-hd-section-badge">Gastronomy</span>
                  <h3>In-House Dining & Cafes</h3>
                </div>
                <div className="sb-hd-dining-grid">
                  {hotel.dining?.map((d, i) => (
                    <div key={i} className="sb-hd-dining-card">
                      <div className="sb-hd-dining-icon">
                        <i className="bi bi-cup-hot-fill" />
                      </div>
                      <div className="sb-hd-dining-details">
                        <h4>{d.name}</h4>
                        <p>{d.cuisine}</p>
                        <span className="sb-hd-dining-time">
                          <i className="bi bi-clock" /> {d.timing}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </div>

            {/* Sticky Sidebar Booking Card */}
            <aside className="sb-hd-sidebar">
              <div className="sb-hd-booking-card">
                <header className="sb-hd-card-top">
                  <div className="sb-hd-badge-row">
                    <span className="sb-hd-card-tag">
                      <i className="bi bi-patch-check-fill" /> Best Value Guaranteed
                    </span>
                    {selectedRoom.refundable && (
                      <span className="sb-hd-tag-flex">Free Cancellation</span>
                    )}
                  </div>

                  <div className="sb-hd-price-heading">
                    <div className="sb-hd-price-wrapper">
                      <span className="sb-hd-currency-symbol">
                        {money(selectedRoom.price || 0).slice(0, 1)}
                      </span>
                      <span className="sb-hd-amount">
                        {money(selectedRoom.price || 0).slice(1)}
                      </span>
                    </div>
                    <span className="sb-hd-per-night">/ night</span>
                  </div>

                  <span className="sb-hd-tax-note">
                    <i className="bi bi-info-circle" /> Excludes estimated 12% GST & fees
                  </span>
                </header>

                <div className="sb-hd-card-form">
                  {/* Custom Room Category Dropdown */}
                  <div className="sb-hd-input-group">
                    <label>
                      <i className="bi bi-door-open-fill" />
                      <span>Select Room Category</span>
                    </label>
                    <CustomDropdown
                      value={selectedRoomIndex}
                      options={roomOptions}
                      onChange={(val) => setSelectedRoomIndex(Number(val))}
                    />
                  </div>

                  {/* Date Selection Row with Custom Calendar Trigger */}
                  <div className="sb-hd-dates-row" ref={calendarRef}>
                    <div className="sb-hd-input-group">
                      <label>
                        <i className="bi bi-calendar-check-fill" />
                        <span>Check-In</span>
                      </label>
                      <button
                        type="button"
                        className={`sb-hd-date-trigger ${activeCalendar === "checkIn" ? "is-active" : ""}`}
                        onClick={() =>
                          setActiveCalendar((prev) =>
                            prev === "checkIn" ? null : "checkIn"
                          )
                        }
                      >
                        <i className="bi bi-calendar3" />
                        <span>{formatDateLabel(currentSearch.checkIn)}</span>
                      </button>
                    </div>

                    <div className="sb-hd-input-group">
                      <label>
                        <i className="bi bi-calendar-x-fill" />
                        <span>Check-Out</span>
                      </label>
                      <button
                        type="button"
                        className={`sb-hd-date-trigger ${activeCalendar === "checkOut" ? "is-active" : ""}`}
                        onClick={() =>
                          setActiveCalendar((prev) =>
                            prev === "checkOut" ? null : "checkOut"
                          )
                        }
                      >
                        <i className="bi bi-calendar3" />
                        <span>{formatDateLabel(currentSearch.checkOut)}</span>
                      </button>
                    </div>

                    {/* Popover Custom Calendar Container */}
                    {activeCalendar && (
                      <div className="sb-hd-calendar-popover">
                        <Calendar
                          selectedDate={
                            activeCalendar === "checkIn"
                              ? currentSearch.checkIn
                              : currentSearch.checkOut
                          }
                          minDate={
                            activeCalendar === "checkOut"
                              ? currentSearch.checkIn
                              : undefined
                          }
                          onDateSelect={(selectedDate) =>
                            handleDateSelect(activeCalendar, selectedDate)
                          }
                        />
                      </div>
                    )}
                  </div>

                  {/* Custom Guests Dropdown */}
                  <div className="sb-hd-input-group">
                    <label>
                      <i className="bi bi-people-fill" />
                      <span>Guests & Occupancy</span>
                    </label>
                    <CustomDropdown
                      value={currentSearch.adults}
                      options={guestOptions}
                      onChange={(val) => handleGuestChange(val)}
                    />
                  </div>

                  {/* Dynamic Price Breakdown Summary */}
                  <div className="sb-hd-price-breakdown">
                    <div className="sb-hd-breakdown-row">
                      <span>
                        Room Rate ({nights} {nights > 1 ? "nights" : "night"})
                      </span>
                      <b>{money(totalBasePrice)}</b>
                    </div>
                    <div className="sb-hd-breakdown-row">
                      <span>Taxes & Service Fees (12%)</span>
                      <b>{money(estimatedTax)}</b>
                    </div>
                    <div className="sb-hd-divider" />
                    <div className="sb-hd-breakdown-row sb-hd-total-row">
                      <div className="sb-hd-total-label-wrap">
                        <span className="sb-hd-total-title">Total Price</span>
                        <small className="sb-hd-total-sub">Includes all taxes</small>
                      </div>
                      <strong className="sb-hd-grand-total">
                        {money(grandTotalPrice)}
                      </strong>
                    </div>
                  </div>

                  {/* Primary CTA Button */}
                  <button
                    type="button"
                    className="sb-hd-book-btn"
                    onClick={() => handleProceedToBooking()}
                  >
                    <span>Proceed to Booking</span>
                    <i className="bi bi-arrow-right-short" />
                  </button>

                  {/* Guarantees */}
                  <ul className="sb-hd-guarantees">
                    <li>
                      <i className="bi bi-shield-lock-fill" />
                      <span>Instant Booking Confirmation</span>
                    </li>
                    <li>
                      <i className="bi bi-credit-card-2-front-fill" />
                      <span>Pay Online or at Property</span>
                    </li>
                    <li>
                      <i
                        className={`bi ${
                          selectedRoom.refundable
                            ? "bi-check-circle-fill sb-text-success"
                            : "bi-info-circle-fill sb-text-muted"
                        }`}
                      />
                      <span>
                        {selectedRoom.refundable
                          ? "Free Cancellation Available"
                          : "Non-refundable Rate"}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </aside>
          </section>
        )}

        {/* SECTION 2: ROOMS & RATES */}
        {(activeTab === "rooms" || activeTab === "all") && (
          <section className="sb-hd-section" id="rooms">
            <aside className="sb-hd-block">
              <div className="sb-hd-section-header">
                <h3 className="sb-hd-title">Available Room Options</h3>
                <p className="sb-hd-subtitle">
                  Select your preferred room type to proceed with booking
                </p>
              </div>

              <div className="sb-hd-rooms">
                {hotelRooms.map((room, idx) => {
                  const isSelected = selectedRoomIndex === idx;

                  return (
                    <article
                      key={room.id || idx}
                      className={`sb-hd-room-card ${isSelected ? "sb-hd-room-selected" : ""}`}
                    >
                      {isSelected && (
                        <div className="sb-hd-selected-badge">
                          <i className="bi bi-check-circle-fill" /> Selected
                        </div>
                      )}

                      <div className="sb-hd-room-media">
                        <img
                          src={
                            room.image ||
                            "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80"
                          }
                          alt={room.name}
                          className="sb-hd-room-img"
                          loading="lazy"
                        />
                        <span className="sb-hd-room-size-badge">
                          <i className="bi bi-aspect-ratio" /> {room.size}
                        </span>
                      </div>

                      <div className="sb-hd-room-info">
                        <div className="sb-hd-room-head">
                          <h4 className="sb-hd-room-title">{room.name}</h4>
                          <p className="sb-hd-room-meta">
                            <span>
                              <i className="bi bi-journals" /> {room.bedType}
                            </span>
                            <span className="sb-hd-dot">•</span>
                            <span>
                              <i className="bi bi-people" /> Max{" "}
                              {room.maxGuests} Guests
                            </span>
                          </p>
                        </div>

                        <ul className="sb-hd-room-perks">
                          <li className="sb-hd-perk-highlight">
                            <i className="bi bi-egg-fried" /> {room.mealType}
                          </li>
                          <li
                            className={
                              room.refundable
                                ? "sb-text-success"
                                : "sb-text-muted"
                            }
                          >
                            <i
                              className={
                                room.refundable
                                  ? "bi bi-shield-check"
                                  : "bi bi-info-circle"
                              }
                            />
                            {room.refundable
                              ? "Free Cancellation until 24 hrs prior"
                              : "Non-refundable Rate"}
                          </li>
                          {room.perks?.map((p, pIdx) => (
                            <li key={pIdx}>
                              <i className="bi bi-check2" /> {p}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="sb-hd-room-price">
                        <div className="sb-hd-price-box">
                          <div className="sb-hd-price-per-night">
                            <span className="sb-hd-price-amount">
                              {money(room.price || 0)}
                            </span>
                            <small className="sb-hd-price-unit">/ night</small>
                          </div>
                          <span className="sb-hd-total-price">
                            {money((room.price || 0) * nights)} total for{" "}
                            {nights} {nights > 1 ? "nights" : "night"}
                          </span>
                          <span className="sb-hd-tax-inclusive">
                            + Taxes & fees extra
                          </span>
                        </div>

                        <button
                          type="button"
                          className={`sb-hd-reserve-btn ${isSelected ? "sb-btn-active" : ""}`}
                          onClick={() => {
                            setSelectedRoomIndex(idx);
                            handleProceedToBooking(room);
                          }}
                        >
                          {isSelected ? "Selected" : "Select Room"}
                          <i className="bi bi-arrow-right-short" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </aside>
          </section>
        )}

        {/* SECTION 3: LOCATION */}
        {(activeTab === "location" || activeTab === "all") && (
          <section className="sb-hd-section" id="location">
            <div className="sb-hd-block">
              <h3>Location & Nearby Places</h3>
              <div className="sb-hd-location-layout">
                <div className="sb-hd-location-left">
                  <h4>
                    <i className="bi bi-geo-alt-fill" /> Hotel Address
                  </h4>
                  <p>{hotel.address}</p>
                  <hr />
                  <h4>Key Transit & Landmarks</h4>
                  <ul className="sb-hd-nearby-list">
                    <li>
                      <i className="bi bi-airplane" /> International Airport -
                      12.4 km (30 mins drive)
                    </li>
                    <li>
                      <i className="bi bi-train-front" /> Central Railway
                      Station - 4.1 km
                    </li>
                    <li>
                      <i className="bi bi-building" /> Financial & Business
                      District - 1.2 km
                    </li>
                    <li>
                      <i className="bi bi-bag" /> Premier Shopping Mall &
                      Promenade - 800 meters
                    </li>
                  </ul>
                </div>
                <div className="sb-hd-location-right">
                  <div className="sb-hd-map-placeholder">
                    <i className="bi bi-map-fill" />
                    <p>Map View for {hotel.name}</p>
                    <small>{hotel.address}</small>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 4: RULES & GUEST PHOTOS */}
        {(activeTab === "rules" || activeTab === "all") && (
          <section className="sb-hd-section" id="rules">
            <div className="sb-hd-block">
              <h3>Property Rules & Stay Policies</h3>
              <ul className="sb-hd-policy-list">
                {hotel.policies?.map((policy, idx) => (
                  <li key={idx}>
                    <i className="bi bi-info-circle-fill" /> {policy}
                  </li>
                ))}
              </ul>
            </div>

            <div className="sb-hd-block">
              <h3>Photos Uploaded by Recent Guests</h3>
              <div className="sb-hd-guest-photos">
                {hotel.guestPhotos?.map((imgUrl, i) => (
                  <img
                    key={i}
                    src={imgUrl}
                    alt={`Guest photo ${i + 1}`}
                    className="sb-hd-guest-img"
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SECTION 5: USER REVIEWS */}
        {(activeTab === "reviews" || activeTab === "all") && (
          <section className="sb-hd-section" id="reviews">
            <div className="sb-hd-block">
              <h3>Verified Guest Ratings & Reviews</h3>

              <div className="sb-hd-rating-breakdown">
                <div className="sb-hd-cat-score">
                  <span>Cleanliness</span>
                  <b>{hotel.reviewCategories?.cleanliness || 5} / 5</b>
                </div>
                <div className="sb-hd-cat-score">
                  <span>Location</span>
                  <b>{hotel.reviewCategories?.location || 5} / 5</b>
                </div>
                <div className="sb-hd-cat-score">
                  <span>Service Quality</span>
                  <b>{hotel.reviewCategories?.service || 5} / 5</b>
                </div>
                <div className="sb-hd-cat-score">
                  <span>Value for Money</span>
                  <b>{hotel.reviewCategories?.valueForMoney || 5} / 5</b>
                </div>
              </div>

              <div className="sb-hd-reviews-container">
                {hotel.reviews?.map((r) => (
                  <div className="sb-hd-review" key={r.id}>
                    <div className="sb-hd-review-top">
                      <span>
                        {r.author} <small>· {r.date}</small>
                      </span>
                      <em className="sb-hd-review-score">
                        <i className="bi bi-star-fill" /> {r.rating} / 5
                      </em>
                    </div>
                    <p>{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SECTION 6: SIMILAR PROPERTIES */}
        {(activeTab === "similar" || activeTab === "all") && (
          <section className="sb-hd-section" id="similar">
            <div className="sb-hd-block">
              <h3>Similar Stays in {hotel.city}</h3>
              <div className="sb-hd-similar-grid">
                {similarProperties.map((sim) => (
                  <div
                    key={sim.id}
                    className="sb-hd-similar-card"
                    onClick={() => {
                      sessionStorage.setItem(
                        `hotel-result:${sim.id}`,
                        JSON.stringify(sim),
                      );
                      navigate(`/hotels/${sim.id}`);
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <div
                      className="sb-hd-similar-img"
                      style={{
                        backgroundImage: `url(${
                          sim.imageUrl || sim.image || FALLBACK_IMAGES[0]
                        })`,
                      }}
                    />
                    <div className="sb-hd-similar-body">
                      <h4>{sim.name}</h4>
                      <p>
                        <i className="bi bi-geo-alt" />{" "}
                        {sim.location || sim.address}
                      </p>
                      <div className="sb-hd-similar-footer">
                        <b>
                          {money(sim.price || 0)} <small>/ night</small>
                        </b>
                        <span className="sb-hd-link">View Details</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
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