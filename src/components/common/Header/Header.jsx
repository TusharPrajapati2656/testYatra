import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Brand from "../../../booking/modules/Brand/Brand";
import { useAuth } from "../../../context/AuthContext";
import "./Header.css";

// Real nav destinations only — "My Trips"/Login/Account are actions, not
// pages to switch between, so they stay outside the sliding-pill groups.
const UTIL_LINKS = [
  { key: "offers", label: "Offers", href: "#offers" },
  { key: "support", label: "Support", href: "#support" },
];

// The site's real top-level sections. "Holiday" links to /packages — the
// route itself is still packages/packageRoutes.jsx, only the label changes.
const SITE_LINKS = [
  { key: "flights", label: "Flights", to: "/" },
  { key: "hotels", label: "Hotels", to: "/hotels" },
  { key: "cabs", label: "Cabs", to: "/cabs" },
  { key: "visa", label: "Visa", to: "/visa" },
  { key: "holiday", label: "Holiday", to: "/packages" },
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

export default function Header({ transparent = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, openAuth, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const utilPill = useSlidingPill(null);
  const activeSiteIndex = SITE_LINKS.findIndex(
    (link) => link.key === activeSiteKey(location.pathname),
  );
  const sitePill = useSlidingPill(activeSiteIndex);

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
    const measure = () => setHeaderHeight(headerRef.current?.offsetHeight || 0);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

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
      }`}
    >
      <button className="sb-logo-button" onClick={() => navigate("/")}>
        <Brand light={transparent && !scrolled} />
      </button>
      <nav>
        {/* Only rendered once scrolled — hidden entirely at the top of the
            page, as requested. */}
        {scrolled && (
          <div className="sb-nav-tabs" ref={sitePill.containerRef}>
            <span className="sb-nav-tabs-pill" style={sitePill.style} aria-hidden="true" />
            {SITE_LINKS.map((link, index) => (
              <Link
                key={link.key}
                to={link.to}
                ref={(el) => (sitePill.itemRefs.current[index] = el)}
                onMouseEnter={() => sitePill.setHoverIndex(index)}
                onMouseLeave={() => sitePill.setHoverIndex(null)}
                className={activeSiteIndex === index ? "sb-nav-tab-active" : ""}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}

        <div
          className="sb-nav-tabs"
          ref={utilPill.containerRef}
          onMouseLeave={() => utilPill.setHoverIndex(null)}
        >
          <span className="sb-nav-tabs-pill" style={utilPill.style} aria-hidden="true" />
          {UTIL_LINKS.map((link, index) => (
            <a
              key={link.key}
              href={link.href}
              ref={(el) => (utilPill.itemRefs.current[index] = el)}
              onMouseEnter={() => utilPill.setHoverIndex(index)}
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
        rest of the page doesn't jump up underneath it. */}
    <div className="sb-header-spacer" style={{ height: scrolled ? headerHeight : 0 }} aria-hidden="true" />
    </>
  );
}
