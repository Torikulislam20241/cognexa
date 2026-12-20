import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, ArrowUpRight } from "lucide-react";
import { useData } from "../context/DataContext";

export default function Footer() {
  const { site, user } = useData();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-container footer-grid">
        <div className="footer-col">
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "0.85rem" }}>
            <img src="/assets/img/logo.svg" alt="Cognexa seal" width="36" height="36" />
            <div>
              <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.18rem", color: "#fff" }}>
                {site.name}
              </strong>
              <div style={{ fontSize: "0.72rem", color: "#849c97" }}>{site.short}</div>
            </div>
          </div>
          <p style={{ fontSize: "0.86rem", color: "#9eb3ae", maxWidth: "36ch", lineHeight: 1.6 }}>
            {site.tagline}
          </p>
          <p style={{ fontSize: "0.78rem", color: "#6c847f", fontStyle: "italic", margin: 0 }}>
            “{site.motto}”
          </p>
        </div>

        <div className="footer-col">
          <h4>Contact</h4>
          <ul>
            <li style={{ display: "flex", gap: "0.5rem", fontSize: "0.85rem", color: "#c7d6d3" }}>
              <MapPin size={15} style={{ flexShrink: 0, marginTop: 3, color: "#2dd4bf" }} />
              <span>{(site.address || []).join(", ")}</span>
            </li>
            <li>
              <a href={`tel:${site.phoneHref}`} style={{ display: "inline-flex", gap: "0.5rem", alignItems: "center" }}>
                <Phone size={14} color="#2dd4bf" /> {site.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} style={{ display: "inline-flex", gap: "0.5rem", alignItems: "center" }}>
                <Mail size={14} color="#2dd4bf" /> {site.email}
              </a>
            </li>
            <li><Link to="/contact">Contact Form ↗</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>About Us</h4>
          <ul>
            <li><Link to="/about">About the Lab</Link></li>
            <li><Link to="/about/vision-mission">Vision &amp; Mission</Link></li>
            <li><Link to="/about/message">Leadership Messages</Link></li>
            <li><Link to="/about/hr">Human Resource</Link></li>
            <li><Link to="/administration">Administrative Wings</Link></li>
            <li><Link to="/about/ethics-committee">Ethics Committee</Link></li>
            <li><Link to="/policies">Lab Policies</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <ul>
            <li><Link to="/research">Research Overview</Link></li>
            <li><Link to="/research/departments">Research Departments</Link></li>
            <li><Link to="/publications">Publications &amp; Patents</Link></li>
            <li><Link to="/team">Research Team</Link></li>
            <li><Link to="/advisory-panel">Advisory Panel</Link></li>
            <li><Link to="/news">News &amp; Events</Link></li>
            <li><Link to="/gallery">Photo Gallery</Link></li>
            <li><Link to="/join">Join Us</Link></li>
            <li>
              <Link to={user ? "/portal" : "/login"} style={{ color: "#2dd4bf", fontWeight: 600 }}>
                {user ? "Workspace Portal" : "Member / Admin Login"} <ArrowUpRight size={13} style={{ display: "inline" }} />
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="site-container footer-bottom">
        <span>2023–{year} © {site.fullName}. All rights reserved.</span>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          {(site.socials || []).map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer noopener" style={{ color: "#9eb3ae" }}>
              {s.label}
            </a>
          ))}
          <Link to={user ? "/portal" : "/login"} style={{ color: "#2dd4bf" }}>
            Staff &amp; Member Portal ↗
          </Link>
        </div>
      </div>

      <img src="/assets/img/logo.svg" alt="" aria-hidden="true" className="footer-watermark" />
    </footer>
  );
}
