import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Brand from "../../../booking/modules/Brand/Brand";
import { useAuth } from "../../../context/AuthContext";
import flightIcon from "../../../assets/images/svg/flight.svg";
import hotelIcon from "../../../assets/images/svg/hotel.svg";
import cabIcon from "../../../assets/images/svg/cab.svg";
import holidayIcon from "../../../assets/images/svg/holiday.svg";
import "./Header.css";

// Real nav destinations only — "My Trips"/Login/Account are actions, not
// pages to switch between, so they stay outside the sliding-pill groups.
const UTIL_LINKS = [
  { key: "offers", label: "Offers", href: "#offers" },
  { key: "support", label: "Support", href: "#support" },
];

// The site's real top-level sections. "Holiday" links to /packages — the
// route itself is still packages/packageRoutes.jsx, only the label changes.
// No `icon` for Visa — there's no matching SVG for it yet, so that link
// just renders its label like before.
const SITE_LINKS = [
  { key: "flights", label: "Flights", to: "/", icon: flightIcon },
  { key: "hotels", label: "Hotels", to: "/hotels", icon: hotelIcon },
  { key: "cabs", label: "Cabs", to: "/cabs", icon: cabIcon },
  { key: "visa", label: "Visa", to: "/visa" },
  { key: "holiday", label: "Holiday", to: "/packages", icon: holidayIcon },
];

// Which SITE_LINKS entry the current URL belongs to — prefix-matched so
// deeper flow pages (e.g. /hotel-search-results, /review, /seats) still
// highlight their section instead of nothing. Falls back to "flights"
// since that flow's routes (/flights, /review, /seats, /payment, /ticket)
// don't share one common prefix.
function activeSiteKey(pathname) {
  if (pathname.startsWith("/hotel")) return "hotels";
  if (pathname.startsWith("/cabs")) return "cabs";
  if (pathname.startsWith("/visa")) return "visa";
  if (pathname.startsWith("/packages")) return "holiday";
  return "flights";
}

// Floating pill that slides to whichever item is hovered, falling back to
// `activeIndex` (the current page) when nothing is hovered — ported from a
// KnifeNavbar reference's getBoundingClientRect-based floating card, minus
// the knife/blade visuals.
function useSlidingPill(activeIndex = null) {
  const containerRef = useRef(null);
  const itemRefs = useRef([]);
  const [hoverIndex, setHoverIndex] = useState(null);
  const [style, setStyle] = useState({ opacity: 0 });
  const index = hoverIndex ?? activeIndex;

  useEffect(() => {
    const container = containerRef.current;
    const target = index == null ? null : itemRefs.current[index];
    if (!container || !target) {
      setStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    setStyle({
      opacity: 1,
      transform: `translateX(${targetRect.left - containerRect.left}px)`,
      width: targetRect.width,
    });
  }, [index]);

  return { containerRef, itemRefs, style, setHoverIndex };
}

export default function Header({ transparent = false, disableScrollFixed = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, openAuth, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Destructured immediately (rather than kept as `utilPill.x`/`sitePill.x`)
  // so the react-hooks/refs lint rule can track each value independently —
  // property access on a hook-returned object that contains a ref gets
  // conservatively flagged as "accessing a ref during render" otherwise.
  const {
    containerRef: utilContainerRef,
    itemRefs: utilItemRefs,
    style: utilPillStyle,
    setHoverIndex: setUtilHoverIndex,
  } = useSlidingPill(null);
  const activeSiteIndex = SITE_LINKS.findIndex(
    (link) => link.key === activeSiteKey(location.pathname),
  );
  const {
    containerRef: siteContainerRef,
    itemRefs: siteItemRefs,
    style: sitePillStyle,
    setHoverIndex: setSiteHoverIndex,
  } = useSlidingPill(activeSiteIndex);

  // Once scrolled a little, the header switches to a solid white/dark-text
  // look (and a dark logo) and becomes position:fixed to the viewport.
  // It has to be `fixed` rather than `sticky` here: on hero pages (Home,
  // HotelHome, ...) this component is rendered *inside* the hero <main>,
  // so a sticky header can only stay stuck while that (comparatively
  // short) hero block is still on screen — past it, the header (and its
  // nav links) would scroll away and vanish for the rest of the page.
  // `fixed` is positioned purely against the viewport, independent of
  // whatever parent it happens to be nested in, so it stays visible for
  // the entire page. headerRef/headerHeight back a spacer that reserves
  // the same space so switching to fixed doesn't jump the page content.
  const headerRef = useRef(null);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    // Checks window.scrollY first, falling back to the html/body scrollTop —
    // whichever element actually owns the scroll on a given page.
    const getScrollY = () =>
      window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
    const onScroll = () => setScrolled(getScrollY() > 40);
    onScroll();
    // Listened on document with capture so this still fires even if some
    // inner element (not window) is the one actually scrolling — scroll
    // events don't bubble, but capture-phase listeners still see them.
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", onScroll, true);
  }, []);

  useEffect(() => {
    const measure = () => {
      const height = headerRef.current?.offsetHeight || 0;
      setHeaderHeight(height);
      // Exposed so any page can offset something (e.g. a sticky sidebar)
      // below the fixed header instead of guessing a static px value —
      // see .sb-checkout-side in booking.css.
      document.documentElement.style.setProperty("--sb-header-height", `${height}px`);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
    // Re-measures when `scrolled` flips too — the nav row (SITE_LINKS) only
    // renders once scrolled, which changes the header's actual height.
  }, [scrolled]);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.first_name ||
    user?.email ||
    user?.phone ||
    "";
  const initial = displayName ? displayName.trim().charAt(0).toUpperCase() : "?";

  const handleLogout = async () => {
    setMenuOpen(false);
    await signOut();
    navigate("/");
  };

  return (
    <>
    <header
      ref={headerRef}
      className={`sb-header ${transparent ? "sb-header-hero" : ""} ${
        scrolled ? "sb-header-scrolled" : ""
      } ${disableScrollFixed ? "sb-header-scroll-static" : ""}`}
    >
      <button className="sb-logo-button" onClick={() => navigate("/")}>
        <Brand light={transparent && !scrolled} />
      </button>
      <nav>
        {/* Only rendered once scrolled — hidden entirely at the top of the
            page, as requested. */}
        {scrolled && (
          <div className="sb-nav-tabs sb-site-nav-tabs" ref={siteContainerRef}>
            <span className="sb-nav-tabs-pill" style={sitePillStyle} aria-hidden="true" />
            {SITE_LINKS.map((link, index) => (
              <Link
                key={link.key}
                to={link.to}
                ref={(el) => (siteItemRefs.current[index] = el)}
                onMouseEnter={() => setSiteHoverIndex(index)}
                onMouseLeave={() => setSiteHoverIndex(null)}
                className={activeSiteIndex === index ? "sb-nav-tab-active" : ""}
              >
                {link.icon && <img src={link.icon} alt="" className="sb-nav-icon" />}
                {link.label}
              </Link>
            ))}
          </div>
        )}

        <div
          className="sb-nav-tabs"
          ref={utilContainerRef}
          onMouseLeave={() => setUtilHoverIndex(null)}
        >
          <span className="sb-nav-tabs-pill" style={utilPillStyle} aria-hidden="true" />
          {UTIL_LINKS.map((link, index) => (
            <a
              key={link.key}
              href={link.href}
              ref={(el) => (utilItemRefs.current[index] = el)}
              onMouseEnter={() => setUtilHoverIndex(index)}
            >
              {link.label}
            </a>
          ))}
        </div>

        <button className="sb-mytrips">
          <i className="bi bi-suitcase2" /> My Trips
        </button>
        {user ? (
          <div className="sb-account" ref={menuRef}>
            <button
              type="button"
              className="sb-account-avatar"
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="true"
              aria-expanded={menuOpen}
              aria-label="Account menu"
            >
              {initial}
            </button>
            {menuOpen && (
              <div className="sb-account-menu">
                <div className="sb-account-menu__identity">{displayName}</div>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    alert("Profile page is not implemented yet.");
                  }}
                >
                  <i className="bi bi-person" /> Profile
                </button>
                <button type="button" onClick={handleLogout}>
                  <i className="bi bi-box-arrow-right" /> Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <button className="sb-signup" onClick={() => openAuth("signup")}>
              Sign up
            </button>
            <button className="sb-login" onClick={() => openAuth("login")}>
              <i className="bi bi-person-circle" /> Login
            </button>
          </>
        )}
      </nav>
    </header>
    {/* Reserves the header's own height once it goes position:fixed, so the
        rest of the page doesn't jump up underneath it — not needed when
        disableScrollFixed keeps the header in normal flow instead. */}
    {!disableScrollFixed && (
      <div className="sb-header-spacer" style={{ height: scrolled ? headerHeight : 0 }} aria-hidden="true" />
    )}
    </>
  );
}
