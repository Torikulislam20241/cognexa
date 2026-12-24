import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, Moon, Shield, Sun, X } from "lucide-react";
import { useData } from "../context/DataContext";
import BrandLogo from "./BrandLogo";

const MAIN_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/research", label: "Research" },
  { to: "/team", label: "Team" },
  { to: "/publications", label: "Publications" },
  { to: "/join", label: "Join CIKI Lab" },
];

export default function Navbar({ theme, onToggleTheme }) {
  const { user } = useData();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const headerRef = useRef(null);
  const toggleBtnRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    const handlePointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [menuOpen]);

  return (
    <header className="topbar" ref={headerRef}>
      <nav className="site-container nav-inner" aria-label="Primary navigation">
        <Link to="/" className="brand ciki-brand-link" aria-label="CIKI Lab home">
          <BrandLogo variant="auto" compactOnMobile showDarkSubtitle showLabel={false} height={42} className="ciki-header-logo" />
        </Link>

        <ul className="nav-links">
          {MAIN_LINKS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={Boolean(item.end)}
                className={({ isActive }) =>
                  `nav-link${item.to === "/join" ? " nav-link--join" : ""}${isActive ? " active" : ""}`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="nav-tools">
          <button
            type="button"
            className="icon-pill"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link to={user ? "/portal" : "/login"} className="btn btn--primary btn--sm nav-signin-btn">
            {user ? (
              <>
                <Shield size={15} /> Portal
              </>
            ) : (
              "Sign In"
            )}
          </Link>

          <button
            ref={toggleBtnRef}
            type="button"
            className="icon-pill menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-header-menu"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Compact mobile bar with quick Join CTA + keyboard-accessible dropdown kept inside header */}
      <div className="mobile-quick-strip">
        <div className="site-container mobile-quick-strip__inner">
          <NavLink to="/join" className="mobile-quick-strip__join">
            Join CIKI Lab
          </NavLink>
          <span className="mobile-quick-strip__tag">Center for Intelligence, Knowledge &amp; Innovation</span>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-header-menu" className="mobile-header-dropdown" role="region" aria-label="Mobile menu">
          <div className="site-container">
            <ul className="mobile-header-dropdown__list">
              {MAIN_LINKS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={Boolean(item.end)}
                    className={({ isActive }) =>
                      `mobile-header-dropdown__link${item.to === "/join" ? " is-join" : ""}${isActive ? " active" : ""}`
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mobile-header-dropdown__foot">
              <Link
                to={user ? "/portal" : "/login"}
                className="btn btn--primary btn--sm"
                onClick={() => setMenuOpen(false)}
              >
                {user ? `Portal (${user.role})` : "Sign In"}
              </Link>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  setMenuOpen(false);
                  toggleBtnRef.current?.focus();
                }}
              >
                Close menu
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
