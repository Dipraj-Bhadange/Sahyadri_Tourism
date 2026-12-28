/**
 * Top navigation bar & mobile drawer.
 * What it does: shows brand mark, page links, active place indicator, Ctrl+K
 *   search trigger, favourites badge, and responsive slide-out menu on mobile.
 * How to change: add/rename navigation links in the JSX below (keep matching
 *   routes in src/App.jsx). Adjust sticky scroll threshold (48px) in useEffect.
 */
import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { Globe, Heart, Menu, Search, X } from "lucide-react";
import { PlaneIcon } from "./Icons.jsx";

export default function Navbar({ favCount, activePlaceName = "", onOpenSearch }) {
  const shortPlace = activePlaceName ? activePlaceName.split(",")[0].trim() : "";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [location.pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const solidHeader = scrolled || !isHome;

  return (
    <>
      <header className={`site-header${solidHeader ? " is-scrolled" : ""}`} id="siteHeader">
        <div className="container header-inner">
          <Link className="brand" to="/" aria-label="SAHYADRI Home">
            <span className="brand-mark" aria-hidden="true">
              <PlaneIcon size={18} />
            </span>
            <span className="brand-wordmark">
              <strong>SAHYADRI</strong>
              <small>Discover Beyond</small>
            </span>
          </Link>

          <nav className="site-nav" aria-label="Primary navigation">
            <NavLink to="/destinations">Destinations</NavLink>
            <NavLink to="/map">Explore Map</NavLink>
            <NavLink to="/heritage">Heritage</NavLink>
            <NavLink to="/planner">Travel Planner</NavLink>
            <NavLink to="/visitor-info">Visitor Info</NavLink>
          </nav>

          <div className="header-actions">
            {shortPlace && (
              <Link className="nav-world-pill" to="/map" title={`Active destination: ${activePlaceName} (click to change)`}>
                <Globe size={13} aria-hidden="true" />
                <span>{shortPlace}</span>
              </Link>
            )}
            <button
              className="nav-icon-btn"
              type="button"
              onClick={onOpenSearch}
              aria-label="Search destinations and heritage stories"
              title="Search (Ctrl+K)"
            >
              <Search size={18} />
            </button>

            <NavLink
              className="nav-icon-btn nav-fav-btn"
              to="/favourites"
              aria-label={`Saved destinations (${favCount})`}
              title="Saved destinations"
            >
              <Heart size={18} />
              {favCount > 0 && <span className="nav-badge tabular">{favCount}</span>}
            </NavLink>

            <Link className="btn header-cta" to="/planner">
              Plan Trip
            </Link>

            <button
              className="menu-toggle"
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobileNav"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mobile-nav${menuOpen ? " is-open" : ""}`}
        id="mobileNav"
        aria-hidden={!menuOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMenuOpen(false);
        }}
      >
        <div className="mobile-nav-panel" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div className="mobile-nav-head">
            <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
              <span className="brand-mark" aria-hidden="true">
                <PlaneIcon size={18} />
              </span>
              <span className="brand-wordmark">
                <strong>SAHYADRI</strong>
              </span>
            </Link>
            <button className="icon-btn" type="button" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)}>
              <X size={18} />
            </button>
          </div>
          <nav className="mobile-nav-links" aria-label="Mobile menu">
            <Link to="/">Home</Link>
            <Link to="/destinations">Destinations</Link>
            <Link to="/map">Explore Map &amp; 3D Globe</Link>
            <Link to="/heritage">Heritage &amp; Culture</Link>
            <Link to="/planner">Travel Planner</Link>
            <Link to="/favourites">Saved Destinations ({favCount})</Link>
            <Link to="/visitor-info">Visitor Information</Link>
          </nav>
          <button
            className="btn btn-outline btn-sm"
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenSearch();
            }}
          >
            <Search size={16} />
            Search places
          </button>
          <Link className="btn btn-primary" to="/planner">
            Build My Itinerary
          </Link>
        </div>
      </div>
    </>
  );
}
