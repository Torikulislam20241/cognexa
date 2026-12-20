import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { navLinks } from "../data/site";
import Icon from "./Icon";

// Sticky navbar with theme toggle. Collapses to a hamburger below 860px.
export default function Navbar({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => { setOpen(false); }, [location.pathname]);

  return (
    <header className={`navbar${open ? " nav-open" : ""}`}>
      <nav className="container navbar__inner" aria-label="Primary">
        <Link to="/" className="navbar__brand">
          <img src="/assets/img/logo.svg" alt="Cognexa logo" width="32" height="32" />
          <span>Cognexa</span>
        </Link>

        <ul className="navbar__links" id="primary-menu">
          {navLinks.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.end}>{l.label}</NavLink>
            </li>
          ))}
        </ul>

        <div className="navbar__right">
          <button className="theme-toggle" onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
            <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
          </button>
          <button className="navbar__toggle" aria-expanded={open} aria-controls="primary-menu"
            aria-label="Toggle navigation menu" onClick={() => setOpen((v) => !v)}>
            <span></span>
          </button>
        </div>
      </nav>
    </header>
  );
}
