import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  BookOpen,
  ChevronDown,
  FolderGit2,
  Home,
  Images,
  LogIn,
  Mail,
  Menu,
  Moon,
  Phone,
  Shield,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useData } from "../context/DataContext";

export default function Navbar({ theme, onToggleTheme }) {
  const { site, user } = useData();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const isAboutActive = location.pathname.startsWith("/about") || location.pathname === "/administration" || location.pathname === "/policies";
  const isResearchActive = location.pathname.startsWith("/research") || location.pathname.startsWith("/publications") || location.pathname.startsWith("/achievements");
  const isPeopleActive = location.pathname.startsWith("/team") || location.pathname.startsWith("/members") || location.pathname === "/advisory-panel";
  const isNewsActive = location.pathname.startsWith("/news") || location.pathname.startsWith("/events") || location.pathname.startsWith("/gallery");

  return (
    <>
      {/* AIRIL Tier 1: Slim Top Utility Bar */}
      <div className="utility-strip">
        <div className="site-container utility-strip__inner">
          <div className="utility-strip__group">
            <a href={`mailto:${site.email}`} className="utility-strip__link">
              <Mail size={13} /> {site.email}
            </a>
            <a href={`tel:${site.phoneHref}`} className="utility-strip__link">
              <Phone size={13} /> {site.phone}
            </a>
          </div>
          <div className="utility-strip__group">
            <Link to="/join" className="utility-strip__link">Join Us</Link>
            <Link to="/contact" className="utility-strip__link">Contact Us</Link>
            <Link to={user ? "/portal" : "/login"} className="utility-strip__link" style={{ color: "var(--primary)", fontWeight: 600 }}>
              <LogIn size={13} /> {user ? `Workspace (${user.role})` : "Portal Login"}
            </Link>
          </div>
        </div>
      </div>

      {/* Tier 2: Sticky 72px Navbar (exact torikul-islam height & container width) */}
      <header className="topbar">
        <nav className="site-container nav-inner" aria-label="Primary">
          <Link to="/" className="brand">
            <img src="/assets/img/logo.svg" alt="Cognexa seal" width="38" height="38" />
            <div className="brand__text">
              <span className="brand__name">{site.name || "Cognexa"}</span>
              <span className="brand__sub">AI Research &amp; Innovation Lab</span>
            </div>
          </Link>

          <ul className="nav-links">
            <li>
              <NavLink to="/" end className="nav-link">Home</NavLink>
            </li>

            <li className="nav-item">
              <button type="button" className={`nav-trigger${isAboutActive ? " active" : ""}`}>
                About Us <ChevronDown size={14} />
              </button>
              <div className="nav-dropdown">
                <Link to="/about"><strong>Lab Overview</strong><small>Who we are &amp; governance hub</small></Link>
                <Link to="/about/vision-mission"><strong>Vision &amp; Mission</strong><small>Core philosophy &amp; 5 pillars</small></Link>
                <Link to="/about/message"><strong>Leadership Messages</strong><small>Principal Investigator &amp; Director</small></Link>
                <Link to="/about/hr"><strong>Human Resource</strong><small>Talent operations &amp; onboarding</small></Link>
                <Link to="/administration"><strong>Administrative Wings</strong><small>Operational &amp; technical wings</small></Link>
                <Link to="/about/ethics-committee"><strong>Ethics Committee</strong><small>Research ethics approval board</small></Link>
                <Link to="/policies"><strong>Lab Policies</strong><small>Scientific integrity &amp; privacy</small></Link>
              </div>
            </li>

            <li className="nav-item">
              <button type="button" className={`nav-trigger${isResearchActive ? " active" : ""}`}>
                Research &amp; Innovation <ChevronDown size={14} />
              </button>
              <div className="nav-dropdown">
                <Link to="/research"><strong>Research Overview</strong><small>Active labs &amp; latest outputs</small></Link>
                <Link to="/research/departments"><strong>Research Departments</strong><small>8 interdisciplinary lab tracks</small></Link>
                <Link to="/publications"><strong>Publications &amp; Patents</strong><small>Papers, chapters &amp; IP archive</small></Link>
              </div>
            </li>

            <li className="nav-item">
              <button type="button" className={`nav-trigger${isPeopleActive ? " active" : ""}`}>
                People <ChevronDown size={14} />
              </button>
              <div className="nav-dropdown">
                <Link to="/team"><strong>Research Team</strong><small>PI, leads, associates &amp; trainees</small></Link>
                <Link to="/advisory-panel"><strong>Advisory Panel</strong><small>Global academic &amp; clinical advisors</small></Link>
              </div>
            </li>

            <li className="nav-item">
              <button type="button" className={`nav-trigger${isNewsActive ? " active" : ""}`}>
                News &amp; Media <ChevronDown size={14} />
              </button>
              <div className="nav-dropdown">
                <Link to="/news"><strong>Newsroom</strong><small>Lab breakthroughs &amp; announcements</small></Link>
                <Link to="/events"><strong>Events &amp; Workshops</strong><small>Symposiums &amp; seminar calendar</small></Link>
                <Link to="/gallery"><strong>Photo Gallery</strong><small>Lab life &amp; conference albums</small></Link>
              </div>
            </li>

            <li>
              <NavLink to="/join" className="nav-link">Recruitment</NavLink>
            </li>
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

            <Link to={user ? "/portal" : "/login"} className="btn btn--primary btn--sm">
              {user ? <><Shield size={15} /> Portal</> : "Sign In"}
            </Link>

            <button
              type="button"
              className="icon-pill menu-toggle"
              aria-expanded={drawerOpen}
              aria-label="Toggle navigation menu"
              onClick={() => setDrawerOpen((v) => !v)}
            >
              {drawerOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Full Navigation Drawer */}
      {drawerOpen && (
        <div className="mobile-drawer">
          <div className="mobile-drawer__group">
            <div className="mobile-drawer__label">Workspace &amp; Recruitment</div>
            <div className="mobile-drawer__links">
              <Link to={user ? "/portal" : "/login"}>{user ? `Open Workspace (${user.role})` : "Portal Sign In"}</Link>
              <Link to="/join">Join Us / Recruitment</Link>
              <Link to="/contact">Contact Us</Link>
            </div>
          </div>

          <div className="mobile-drawer__group">
            <div className="mobile-drawer__label">Research &amp; Achievements</div>
            <div className="mobile-drawer__links">
              <Link to="/research">Research Overview</Link>
              <Link to="/research/departments">Research Departments</Link>
              <Link to="/publications">Publications &amp; Patents</Link>
            </div>
          </div>

          <div className="mobile-drawer__group">
            <div className="mobile-drawer__label">People &amp; Governance</div>
            <div className="mobile-drawer__links">
              <Link to="/team">Research Team</Link>
              <Link to="/advisory-panel">Advisory Panel</Link>
              <Link to="/about">About Cognexa</Link>
              <Link to="/about/vision-mission">Vision &amp; Mission</Link>
              <Link to="/about/message">Leadership Messages</Link>
              <Link to="/about/hr">Human Resource</Link>
              <Link to="/administration">Administrative Wings</Link>
              <Link to="/about/ethics-committee">Ethics Committee</Link>
              <Link to="/policies">Lab Policies</Link>
            </div>
          </div>

          <div className="mobile-drawer__group" style={{ borderBottom: "none" }}>
            <div className="mobile-drawer__label">News, Events &amp; Media</div>
            <div className="mobile-drawer__links">
              <Link to="/news">Newsroom</Link>
              <Link to="/events">Events &amp; Workshops</Link>
              <Link to="/gallery">Photo Gallery</Link>
            </div>
          </div>
        </div>
      )}

      {/* CIKI Mobile Bottom Dock */}
      <nav className="mobile-dock" aria-label="Quick mobile navigation">
        <NavLink to="/" end><Home size={18} /><span>Home</span></NavLink>
        <NavLink to="/research"><FolderGit2 size={18} /><span>Research</span></NavLink>
        <NavLink to="/team"><Users size={18} /><span>Team</span></NavLink>
        <NavLink to="/publications"><BookOpen size={18} /><span>Papers</span></NavLink>
      </nav>
    </>
  );
}
