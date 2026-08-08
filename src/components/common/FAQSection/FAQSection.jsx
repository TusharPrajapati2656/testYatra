import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { faqData, cabFaqData } from "../../../data/faqData";
import "./FAQSection.css";

function parseCabRoute(str) {
  if (!str) return { pickup: "Delhi", drop: "Jaipur", tripType: "one-way" };
  const clean = str.replace(/Cab$/i, "").replace(/Services$/i, "").replace(/Taxi/i, "").trim();

  if (/^Cab From /i.test(clean)) {
    const loc = clean.replace(/^Cab From /i, "").trim();
    if (loc.toLowerCase().includes("airport")) {
      const city = loc.replace(/Airport/gi, "").trim();
      return { pickup: loc, drop: city || "City Center", tripType: "airport" };
    }
    return { pickup: loc, drop: "Delhi", tripType: "one-way" };
  }

  if (/ To /i.test(clean)) {
    const parts = clean.split(/ To /i);
    const pickup = parts[0].trim();
    const drop = parts[1].trim();
    const isAirport = pickup.toLowerCase().includes("airport") || drop.toLowerCase().includes("airport");
    return { pickup, drop, tripType: isAirport ? "airport" : "one-way" };
  }

  const location = clean.replace(/Tourist|State|NCR/gi, "").trim();
  return { pickup: location || "Delhi", drop: "Agra", tripType: "one-way" };
}

/* ==========================================================================
   FAQSection Component
   Renders an interactive accordion grid displaying common booking questions.
   ========================================================================== */

export default function FAQSection({ type = "cabs" }) {
  const navigate = useNavigate();
  const isCab = type === "cabs";
  const list = isCab ? cabFaqData : faqData;
  const badgeText = isCab ? "🚕 CAB BOOKING HELP & FAQs" : "🏨 HOTEL BOOKING HELP & FAQs";
  const title = isCab ? "Frequently Asked Questions (Cab Travel)" : "Frequently Asked Questions";
  const subtitle = isCab
    ? "Everything you need to know about outstation cabs, airport taxis, toll inclusions, and hourly rentals on YatraB2B."
    : "Everything you need to know about booking hotels and managing stays on YatraB2B.";

  // Active accordion items (by default first 4 open)
  const [openItems, setOpenItems] = useState(() =>
    list.slice(0, 4).reduce((acc, item) => ({ ...acc, [item.id]: true }), {})
  );

  const [activeTab, setActiveTab] = useState("topCabRoutes");

  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft } = scrollRef.current;
      const scrollTo = direction === "left" ? scrollLeft - 320 : scrollLeft + 320;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  const toggleItem = (id) => {
    setOpenItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleRouteClick = (e, routeText) => {
    e.preventDefault();
    const parsed = parseCabRoute(routeText);
    const searchPayload = {
      pickup: parsed.pickup,
      drop: parsed.drop,
      from: parsed.pickup,
      to: parsed.drop,
      tripType: parsed.tripType || "one-way",
      pickupDate: new Date().toISOString().slice(0, 10),
      pickupTime: "09:30",
    };
    navigate(`/cab-results?from=${encodeURIComponent(parsed.pickup)}&to=${encodeURIComponent(parsed.drop)}`, {
      state: searchPayload
    });
  };

  return (
    <section className={`faq-section ${isCab ? "faq-section--cab" : ""}`} aria-labelledby="faq-section-heading">
      <div className="faq-section__container">
        {/* Section Header */}
        <header className="faq-section__header">
          <span className="faq-section__badge">{badgeText}</span>
          <h2 id="faq-section-heading" className="faq-section__title">
            {title}
          </h2>
          <p className="faq-section__subtitle">{subtitle}</p>
        </header>

        {/* 2-Column Accordion Grid Layout */}
        <div className="faq-section__grid">
          {list.map((item) => {
            const isOpen = !!openItems[item.id];
            return (
              <article
                key={item.id}
                className={`faq-card ${isOpen ? "is-open" : ""} ${isCab ? "faq-card--cab" : ""}`}
                onClick={() => toggleItem(item.id)}
              >
                <div className="faq-card__header-row">
                  <div className="faq-card__icon-wrap" aria-hidden="true">
                    <i className={isCab ? "bi bi-car-front-fill" : "bi bi-question-circle-fill"} />
                  </div>
                  <h3 className="faq-card__question">{item.question}</h3>
                  <button
                    type="button"
                    className="faq-card__toggle-btn"
                    aria-expanded={isOpen}
                    aria-label={`Toggle answer for ${item.question}`}
                  >
                    <i className={`bi ${isOpen ? "bi-chevron-up" : "bi-chevron-down"}`} />
                  </button>
                </div>

                {isOpen && (
                  <div className="faq-card__body animated-fade-in">
                    <p className="faq-card__answer">{item.answer}</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {isCab && (
        <div className="faq-routes-section">
          <div className="faq-routes-section__container">
            {/* Top Cab Routes Carousel */}
            <div className="faq-routes-section__group">
              <div className="faq-routes-header-row">
                <h3 className="faq-routes-section__group-title">
                  <i className="bi bi-compass-fill" style={{ color: "#2563eb", marginRight: "8px" }} />
                  Top Cab Routes
                </h3>
                <span className="faq-routes-subtitle">Swipe or drag to explore top routes</span>
              </div>
              <RouteCarouselTrack
                items={cabRoutesData.topCabRoutes}
                iconClass="bi bi-taxi-front-fill"
                onRouteClick={handleRouteClick}
              />
            </div>

            {/* Cab from Top Cities Carousel */}
            <div className="faq-routes-section__group">
              <div className="faq-routes-header-row">
                <h3 className="faq-routes-section__group-title">
                  <i className="bi bi-geo-alt-fill" style={{ color: "#e11d48", marginRight: "8px" }} />
                  Cab from Top Cities
                </h3>
                <span className="faq-routes-subtitle">Pick cabs directly from popular hubs</span>
              </div>
              <RouteCarouselTrack
                items={cabRoutesData.cabFromTopCities}
                iconClass="bi bi-building-fill-check"
                onRouteClick={handleRouteClick}
              />
            </div>

            {/* Top Airport Cab Routes Carousel */}
            <div className="faq-routes-section__group">
              <div className="faq-routes-header-row">
                <h3 className="faq-routes-section__group-title">
                  <i className="bi bi-airplane-fill" style={{ color: "#0284c7", marginRight: "8px" }} />
                  Top Airport Cab Routes
                </h3>
                <span className="faq-routes-subtitle">24x7 Guaranteed Airport Pickups & Drops</span>
              </div>
              <RouteCarouselTrack
                items={cabRoutesData.topAirportCabRoutes}
                iconClass="bi bi-airplane-engines-fill"
                onRouteClick={handleRouteClick}
              />
            </div>

            {/* Popular State Cab Services Carousel */}
            <div className="faq-routes-section__group faq-routes-section__group--slider">
              <div className="faq-routes-header-row">
                <h3 className="faq-routes-section__group-title">
                  <i className="bi bi-map-fill" style={{ color: "#16a34a", marginRight: "8px" }} />
                  Popular State Cab Services
                </h3>
                <span className="faq-routes-subtitle">Interstate taxis across India</span>
              </div>
              <StateCabsCarouselTrack
                items={stateCabsData}
                onRouteClick={handleRouteClick}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

const cabRoutesData = {
  topCabRoutes: [
    "Delhi To Jaipur Cab",
    "Delhi To Agra Cab",
    "Mumbai To Pune Cab",
    "Pune To Mumbai Cab",
    "Delhi To Chandigarh Cab",
    "Delhi To Dehradun Cab",
    "Delhi To Haridwar Cab",
    "Chandigarh To Shimla Cab",
    "Chennai To Pondicherry Cab",
    "Delhi To Mathura Cab",
    "Delhi To Haldwani Cab",
    "Delhi To Manali Cab",
    "Bangalore To Mysore Cab",
    "Delhi To Rishikesh Cab",
    "Jaipur To Delhi Cab",
    "Dehradun To Delhi Cab",
    "Bhubaneswar To Puri Cab",
    "Siliguri To Gangtok Cab",
    "Delhi To Bareilly Cab",
    "Mysore To Coorg Cab",
    "Mumbai To Goa Cab",
    "Ahmedabad To Vadodara Cab",
    "Bangalore To Hyderabad Cab"
  ],
  cabFromTopCities: [
    "Delhi Taxi Services",
    "Goa Taxi Services",
    "Bangalore Taxi Services",
    "Chennai Taxi Services",
    "Patna Taxi Services",
    "Hyderabad Taxi Services",
    "Kolkata Taxi Services",
    "Jaipur Taxi Services",
    "Pune Taxi Services",
    "Chandigarh Taxi Services",
    "Coimbatore Taxi Services",
    "Indore Taxi Services",
    "Mumbai Taxi Services",
    "Visakhapatnam Taxi Services",
    "Gurgaon Taxi Services",
    "Tirupati Taxi Services",
    "Ahmedabad Taxi Services",
    "Varanasi Taxi Services",
    "Noida Taxi Services",
    "Raipur Taxi Services"
  ],
  topAirportCabRoutes: [
    "Cab From Bangalore Airport",
    "Cab From Hyderabad Airport",
    "Cab From Delhi Airport",
    "Cab From Chennai Airport",
    "Cab From Ahmedabad Airport",
    "Cab From Kolkata Airport",
    "Cab From Amritsar Airport",
    "Cab From Chandigarh Airport",
    "Cab From Jaipur Airport",
    "Cab From Patna Airport",
    "Cab From Madurai Airport",
    "Pune To Mumbai Airport Cab",
    "Ernakulam Airport To Munnar Cab",
    "Srinagar Airport To Gulmarg Cab",
    "Chandigarh To Delhi Airport Cab",
    "Chennai Airport To Pondicherry Cab",
    "Mumbai Airport To Thane Cab",
    "Mumbai Airport To Pune Cab"
  ]
};

const stateCabsData = [
  {
    state: "Andhra Pradesh",
    short: "AP Cabs",
    fullName: "Andhra Pradesh Tourist Cabs",
    image: "https://images.unsplash.com/photo-1600100397608-f010e42ec9fb?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Arunachal Pradesh",
    short: "AR Cabs",
    fullName: "Arunachal Pradesh State Taxi",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Assam",
    short: "AS Cabs",
    fullName: "Assam Tourist Cabs",
    image: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Bihar",
    short: "BR Cabs",
    fullName: "Bihar State Taxi Services",
    image: "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Chhattisgarh",
    short: "CG Cabs",
    fullName: "Chhattisgarh Tourist Cabs",
    image: "https://images.unsplash.com/photo-1627894483216-2138af692e32?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Delhi NCR",
    short: "DL Cabs",
    fullName: "Delhi NCR Cab Services",
    image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Goa",
    short: "GA Cabs",
    fullName: "Goa Beach Taxi Services",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Gujarat",
    short: "GJ Cabs",
    fullName: "Gujarat State Cab Services",
    image: "https://images.unsplash.com/photo-1609766857041-ed402ea8069a?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Haryana",
    short: "HR Cabs",
    fullName: "Haryana Taxi Services",
    image: "https://images.unsplash.com/photo-1595846519845-68e298c2edd8?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Himachal Pradesh",
    short: "HP Cabs",
    fullName: "Himachal Hill Taxi Services",
    image: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Jammu & Kashmir",
    short: "JK Cabs",
    fullName: "J&K Valley Taxi Services",
    image: "https://images.unsplash.com/photo-1566837945700-30057527ade0?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Jharkhand",
    short: "JH Cabs",
    fullName: "Jharkhand State Cabs",
    image: "https://images.unsplash.com/photo-1627894483216-2138af692e32?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Karnataka",
    short: "KA Cabs",
    fullName: "Karnataka State Taxi Service",
    image: "https://images.unsplash.com/photo-1600100397608-f010e42ec9fb?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Kerala",
    short: "KL Cabs",
    fullName: "Kerala Tourism Cabs",
    image: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Ladakh",
    short: "LA Cabs",
    fullName: "Ladakh High Altitude Cabs",
    image: "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Madhya Pradesh",
    short: "MP Cabs",
    fullName: "Madhya Pradesh Tourist Cabs",
    image: "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Maharashtra",
    short: "MH Cabs",
    fullName: "Maharashtra State Cabs",
    image: "https://images.unsplash.com/photo-1566552881560-0be862a7c445?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Manipur",
    short: "MN Cabs",
    fullName: "Manipur Tourist Cabs",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Meghalaya",
    short: "ML Cabs",
    fullName: "Meghalaya Hill Cabs",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Mizoram",
    short: "MZ Cabs",
    fullName: "Mizoram State Taxi",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Nagaland",
    short: "NL Cabs",
    fullName: "Nagaland Tourist Cabs",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Odisha",
    short: "OD Cabs",
    fullName: "Odisha State Taxi Services",
    image: "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Puducherry",
    short: "PY Cabs",
    fullName: "Puducherry Tourist Cabs",
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Punjab",
    short: "PB Cabs",
    fullName: "Punjab State Cab Services",
    image: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Rajasthan",
    short: "RJ Cabs",
    fullName: "Rajasthan Tourist Cab Services",
    image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Sikkim",
    short: "SK Cabs",
    fullName: "Sikkim Hill Taxi Services",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Tamil Nadu",
    short: "TN Cabs",
    fullName: "Tamil Nadu Tourist Cabs",
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Telangana",
    short: "TS Cabs",
    fullName: "Telangana Taxi Services",
    image: "https://images.unsplash.com/photo-1600100397608-f010e42ec9fb?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Tripura",
    short: "TR Cabs",
    fullName: "Tripura State Cabs",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Uttar Pradesh",
    short: "UP Cabs",
    fullName: "Uttar Pradesh Taxi Services",
    image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "Uttarakhand",
    short: "UK Cabs",
    fullName: "Uttarakhand Devbhoomi Cabs",
    image: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=150&auto=format&fit=crop&q=60"
  },
  {
    state: "West Bengal",
    short: "WB Cabs",
    fullName: "West Bengal Tourist Cabs",
    image: "https://images.unsplash.com/photo-1558431382-27e303142255?w=150&auto=format&fit=crop&q=60"
  }
];

/* ==========================================================================
   Carousel Tracks with Mouse Drag-to-Scroll & Interactive Effects
   ========================================================================== */
function RouteCarouselTrack({ items, iconClass, onRouteClick }) {
  const trackRef = useRef(null);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);

  const scrollTrack = (direction) => {
    if (trackRef.current) {
      const amount = 360;
      trackRef.current.scrollBy({
        left: direction === "left" ? -amount : amount,
        behavior: "smooth",
      });
    }
  };

  const handleMouseDown = (e) => {
    if (!trackRef.current) return;
    setIsMouseDown(true);
    setStartX(e.pageX - trackRef.current.offsetLeft);
    setScrollLeftState(trackRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsMouseDown(false);
  };

  const handleMouseUp = () => {
    setIsMouseDown(false);
  };

  const handleMouseMove = (e) => {
    if (!isMouseDown || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    trackRef.current.scrollLeft = scrollLeftState - walk;
  };

  return (
    <div className="faq-routes-carousel-wrapper">
      <button
        type="button"
        className="faq-routes-carousel-arrow faq-routes-carousel-arrow--left"
        onClick={() => scrollTrack("left")}
        aria-label="Scroll left"
      >
        <i className="bi bi-chevron-left" />
      </button>

      <div
        className={`faq-routes-carousel-track ${isMouseDown ? "is-dragging" : ""}`}
        ref={trackRef}
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
      >
        {items.map((route, idx) => (
          <a
            key={idx}
            href={`/cab-results?route=${encodeURIComponent(route)}`}
            className="faq-route-card-pill"
            onClick={(e) => onRouteClick(e, route)}
          >
            <span className="faq-route-card-pill__icon">
              <i className={iconClass} />
            </span>
            <span className="faq-route-card-pill__text">{route}</span>
            <span className="faq-route-card-pill__arrow">
              <i className="bi bi-arrow-right-short" />
            </span>
          </a>
        ))}
      </div>

      <button
        type="button"
        className="faq-routes-carousel-arrow faq-routes-carousel-arrow--right"
        onClick={() => scrollTrack("right")}
        aria-label="Scroll right"
      >
        <i className="bi bi-chevron-right" />
      </button>
    </div>
  );
}

function StateCabsCarouselTrack({ items, onRouteClick }) {
  const trackRef = useRef(null);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);

  const scrollTrack = (direction) => {
    if (trackRef.current) {
      const amount = 360;
      trackRef.current.scrollBy({
        left: direction === "left" ? -amount : amount,
        behavior: "smooth",
      });
    }
  };

  const handleMouseDown = (e) => {
    if (!trackRef.current) return;
    setIsMouseDown(true);
    setStartX(e.pageX - trackRef.current.offsetLeft);
    setScrollLeftState(trackRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsMouseDown(false);
  };

  const handleMouseUp = () => {
    setIsMouseDown(false);
  };

  const handleMouseMove = (e) => {
    if (!isMouseDown || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    trackRef.current.scrollLeft = scrollLeftState - walk;
  };

  return (
    <div className="faq-slider-wrapper">
      <button
        type="button"
        className="faq-slider-arrow faq-slider-arrow--left"
        onClick={() => scrollTrack("left")}
        aria-label="Scroll Left"
      >
        <i className="bi bi-chevron-left" />
      </button>

      <div
        className={`faq-slider-content ${isMouseDown ? "is-dragging" : ""}`}
        ref={trackRef}
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
      >
        {items.map((item, index) => (
          <div
            key={index}
            className="faq-slider-card"
            style={{ cursor: "pointer" }}
            onClick={(e) => onRouteClick(e, item.fullName || item.state)}
          >
            <div className="faq-slider-img-wrap">
              <img src={item.image} alt={item.state} className="faq-slider-img" />
            </div>
            <span className="faq-slider-badge">{item.short}</span>
            <p className="faq-slider-name">{item.fullName}</p>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="faq-slider-arrow faq-slider-arrow--right"
        onClick={() => scrollTrack("right")}
        aria-label="Scroll Right"
      >
        <i className="bi bi-chevron-right" />
      </button>
    </div>
  );
}
