import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Menu, Shield, X } from "lucide-react";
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

const TEAM_SUBLINKS = [
  { to: "/advisory-board", label: "Advisory Board", desc: "External scholars and strategic mentors" },
  { to: "/faculty-fellow", label: "Faculty Fellow", desc: "University faculty Fellows of CIKI Lab" },
  { to: "/team", label: "Research Team", desc: "Investigators, associates, and trainees" },
];

export default function Navbar() {
  const { user } = useData();
  const [menuOpen, setMenuOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const location = useLocation();
  const headerRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const teamHoverOpenAtRef = useRef(0);
  const isTeamRouteActive = ["/team", "/members", "/advisory-board", "/advisory-panel", "/faculty-fellow"].some((prefix) =>
    location.pathname.startsWith(prefix)
  );

  useEffect(() => {
    setMenuOpen(false);
    setTeamOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menuOpen && !teamOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setTeamOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    const handlePointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false);
        setTeamOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [menuOpen, teamOpen]);

  return (
    <header className="topbar" ref={headerRef}>
      <nav className="site-container nav-inner" aria-label="Primary navigation">
        <Link to="/" className="brand ciki-brand-link" aria-label="CIKI Lab home">
          <BrandLogo variant="primary" showDarkSubtitle showLabel={false} height={42} className="ciki-header-logo" />
        </Link>

        <ul className="nav-links">
          {MAIN_LINKS.map((item) =>
            item.to === "/team" ? (
              <li
                key={item.to}
                className={`nav-team-dropdown${teamOpen ? " open" : ""}`}
                onMouseEnter={() => {
                  if (!teamOpen) teamHoverOpenAtRef.current = Date.now();
                  setTeamOpen(true);
                }}
                onMouseLeave={() => setTeamOpen(false)}
              >
                <button
                  type="button"
                  className={`nav-link nav-link--dropdown${isTeamRouteActive ? " active" : ""}`}
                  aria-expanded={teamOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    if (Date.now() - teamHoverOpenAtRef.current < 350) {
                      setTeamOpen(true);
                      return;
                    }
                    setTeamOpen((prev) => !prev);
                  }}
                >
                  Team <ChevronDown size={14} className="nav-team-dropdown__chev" />
                </button>
                {teamOpen && (
                  <div className="nav-team-dropdown__menu" role="menu" aria-label="Team sections">
                    {TEAM_SUBLINKS.map((sub) => (
                      <NavLink
                        key={sub.to}
                        to={sub.to}
                        end={sub.to === "/team"}
                        role="menuitem"
                        className={({ isActive }) => `nav-team-dropdown__item${isActive ? " active" : ""}`}
                        onClick={() => setTeamOpen(false)}
                      >
                        <span className="nav-team-dropdown__label">{sub.label}</span>
                        <span className="nav-team-dropdown__desc">{sub.desc}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </li>
            ) : (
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
            )
          )}
        </ul>

        <div className={`nav-tools${!user ? " nav-tools--empty" : ""}`}>
          {user && (
            <Link to="/portal" className="btn btn--primary btn--sm nav-signin-btn">
              <Shield size={15} /> Portal
            </Link>
          )}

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
              {MAIN_LINKS.map((item) =>
                item.to === "/team" ? (
                  <li key={item.to}>
                    <div className="mobile-header-dropdown__group">
                      <span className="mobile-header-dropdown__group-label">Team</span>
                      <div className="mobile-header-dropdown__sublist">
                        {TEAM_SUBLINKS.map((sub) => (
                          <NavLink
                            key={sub.to}
                            to={sub.to}
                            end={sub.to === "/team"}
                            className={({ isActive }) =>
                              `mobile-header-dropdown__link mobile-header-dropdown__sublink${isActive ? " active" : ""}`
                            }
                            onClick={() => setMenuOpen(false)}
                          >
                            {sub.label}
                          </NavLink>
                        ))}
                      </div>
                    </div>
                  </li>
                ) : (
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
                )
              )}
            </ul>
            <div className="mobile-header-dropdown__foot">
              {user && (
                <Link
                  to="/portal"
                  className="btn btn--primary btn--sm"
                  onClick={() => setMenuOpen(false)}
                >
                  {`Portal (${user.role})`}
                </Link>
              )}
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
