import { Link } from "react-router-dom";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { useData } from "../context/DataContext";
import BrandLogo from "./BrandLogo";

export default function Footer() {
  const { site, user } = useData();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-container footer-grid">
        <div className="footer-col">
          <div style={{ marginBottom: "0.9rem" }}>
            <Link to="/" aria-label="CIKI Lab home" style={{ display: "inline-flex", borderRadius: "0.5rem" }}>
              <BrandLogo variant="reversed" height={42} showLabel={false} />
            </Link>
            <div style={{ fontSize: "0.78rem", color: "#9eb3ae", marginTop: "0.45rem", fontWeight: 600 }}>
              {site.fullName || "CIKI Lab — Center for Intelligence, Knowledge and Innovation"}
            </div>
          </div>
          <p style={{ fontSize: "0.86rem", color: "#c2d0cc", maxWidth: "36ch", lineHeight: 1.6 }}>
            {site.tagline}
          </p>
          <p style={{ fontSize: "0.78rem", color: "#8faaa1", fontStyle: "italic", margin: 0 }}>
            “{site.motto}”
          </p>
        </div>

        <div className="footer-col">
          <h4>Contact</h4>
          <ul>
            <li style={{ display: "flex", gap: "0.5rem", fontSize: "0.85rem", color: "#dce5e2" }}>
              <MapPin size={15} style={{ flexShrink: 0, marginTop: 3, color: "#8faaa1" }} />
              <span>{(site.address || []).join(", ")}</span>
            </li>
            <li>
              <a href={`tel:${site.phoneHref}`} style={{ display: "inline-flex", gap: "0.5rem", alignItems: "center" }}>
                <Phone size={14} color="#8faaa1" /> {site.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} style={{ display: "inline-flex", gap: "0.5rem", alignItems: "center" }}>
                <Mail size={14} color="#8faaa1" /> {site.email}
              </a>
            </li>
            <li><Link to="/contact">Contact Form ↗</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>About &amp; Governance</h4>
          <ul>
            <li><Link to="/about">About CIKI Lab</Link></li>
            <li><Link to="/about/vision-mission">Vision &amp; Mission</Link></li>
            <li><Link to="/about/message">Leadership Messages</Link></li>
            <li><Link to="/about/hr">Human Resource</Link></li>
            <li><Link to="/administration">Administrative Wings</Link></li>
            <li><Link to="/about/ethics-committee">Ethics Committee</Link></li>
            <li><Link to="/policies">Lab Policies</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Research, People &amp; Media</h4>
          <ul>
            <li><Link to="/research">Research Overview</Link></li>
            <li><Link to="/research/departments">Research Areas</Link></li>
            <li><Link to="/publications">Publications &amp; Patents</Link></li>
            <li><Link to="/advisory-panel">Advisory Board</Link></li>
            <li><Link to="/team#executive-members">Executive Members</Link></li>
            <li><Link to="/team#academic-members">Academic Members</Link></li>
            <li><Link to="/team#research-team">Research Team</Link></li>
            <li><Link to="/news">News &amp; Events</Link></li>
            <li><Link to="/gallery">Photo Gallery</Link></li>
            <li><Link to="/join">Join CIKI Lab</Link></li>
            <li><Link to="/join#membership-structure">Membership Structure</Link></li>
            <li>
              <Link to={user ? "/portal" : "/login"} style={{ color: "#8faaa1", fontWeight: 600 }}>
                {user ? "Workspace Portal" : "Sign In"} <ArrowUpRight size={13} style={{ display: "inline" }} />
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="site-container footer-bottom">
        <span>2023–{year} © {site.fullName || "CIKI Lab — Center for Intelligence, Knowledge and Innovation"}. All rights reserved.</span>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
          {(site.socials || []).map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer noopener" style={{ color: "#c2d0cc" }}>
              {s.label}
            </a>
          ))}
          <Link to={user ? "/portal" : "/login"} style={{ color: "#8faaa1" }}>
            {user ? "Portal" : "Member Sign In"} ↗
          </Link>
        </div>
      </div>
    </footer>
  );
}
