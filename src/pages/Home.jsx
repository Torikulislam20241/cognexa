import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  ExternalLink,
  FileText,
  GraduationCap,
  Shield,
  Users,
} from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";
import DynamicIcon from "../components/DynamicIcon";
import Modal from "../components/Modal";

const TEAM_GROUPS = [
  {
    title: "Advisory Board",
    desc: "External scholars and clinical mentors providing strategic guidance and review.",
    to: "/advisory-panel",
    icon: GraduationCap,
  },
  {
    title: "Executive Members",
    desc: "Lab leadership overseeing governance, scientific policy, and cross-unit initiatives.",
    to: "/team#executive-members",
    icon: Shield,
  },
  {
    title: "Academic Members",
    desc: "University faculty appointed as Fellows mentoring interdisciplinary research.",
    to: "/team#academic-members",
    icon: Award,
  },
  {
    title: "Research Team",
    desc: "Principal investigators, senior researchers, associates, and trainees driving daily work.",
    to: "/team#research-team",
    icon: Users,
  },
];

export default function Home() {
  const { site, departments, members, publications, newsEvents, positions } = useData();
  usePageMeta("Home", `${site.fullName || "CIKI Lab — Center for Intelligence, Knowledge and Innovation"}. ${site.tagline}`);

  const [activeStory, setActiveStory] = useState(null);

  const featuredPub =
    publications.find((p) => (p.slug || "").includes("coins") || (p.title || "").toLowerCase().includes("coins")) ||
    publications.find((p) => p.doi_url) ||
    publications[0];

  const latestNews = newsEvents.slice(0, 3);
  const ticker = site.tickerItems || [];
  const openPositionsCount = positions.filter((p) => p.status === "Open").length;
  const pi = members.find((m) => m.slug === "ishtiak-al-mamoon") || members.find((m) => m.is_advisor) || members[0];
  const showcaseMembers = members.filter((m) => !m.is_advisor).slice(0, 12);

  return (
    <>
      {/* 1 — STATIC RESTRAINED OPENING SECTION */}
      <section className="ciki-hero">
        <div className="site-container ciki-hero-grid">
          <div>
            <div className="ciki-hero-kicker">
              <span>{site.name || "CIKI Lab"}</span>
              <span aria-hidden="true">·</span>
              <span>{site.locationBadge || "Dhaka, Bangladesh"}</span>
            </div>

            <h1 className="ciki-hero-title">
              {site.fullName || "CIKI Lab — Center for Intelligence, Knowledge and Innovation"}
            </h1>

            <p className="ciki-hero-lead">
              {site.tagline ||
                "An interdisciplinary research laboratory advancing artificial intelligence, computational data systems, human-centered technology, and applied scientific inquiry."}
            </p>

            <div className="ciki-hero-actions">
              <Link to="/research" className="btn btn--primary btn--hero">
                Explore Research <ArrowRight size={18} />
              </Link>
              <Link to="/join" className="btn btn--ghost btn--hero">
                Join CIKI Lab
              </Link>
            </div>
          </div>

          <aside className="ciki-hero-panel" aria-label="Research lab snapshot">
            <div className="ciki-hero-panel__row">
              <span className="muted" style={{ fontSize: "0.86rem" }}>Research Areas</span>
              <strong style={{ fontSize: "1.2rem", color: "var(--primary)" }}>
                {departments.length > 0 ? departments.length : "Interdisciplinary"}
              </strong>
            </div>
            <div className="ciki-hero-panel__row">
              <span className="muted" style={{ fontSize: "0.86rem" }}>Published &amp; Indexed Works</span>
              <strong style={{ fontSize: "1.2rem" }}>
                {publications.length > 0 ? publications.length : "Active"}
              </strong>
            </div>
            <div className="ciki-hero-panel__row">
              <span className="muted" style={{ fontSize: "0.86rem" }}>Team &amp; Advisory Community</span>
              <strong style={{ fontSize: "1.2rem" }}>
                {members.length > 0 ? members.length : "Growing"}
              </strong>
            </div>
            <div className="ciki-hero-panel__row">
              <span className="muted" style={{ fontSize: "0.86rem" }}>Recruitment Status</span>
              <Link to="/join" className="btn--link" style={{ fontSize: "0.92rem" }}>
                {openPositionsCount > 0 ? `${openPositionsCount} Open` : "View Positions"} <ArrowRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* 2 — TOPIC TICKER & CORE FOCUS (MOVED BELOW OPENING) */}
      {ticker.length > 0 && (
        <div className="ciki-overview-strip" aria-label="Research themes">
          <div className="toolbelt" style={{ border: "none", background: "transparent", paddingBlock: 0 }}>
            <div className="marquee-track">
              {[...ticker, ...ticker].map((item, idx) => (
                <span key={`${item}-${idx}`} className="marquee-item">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3 — FEATURED RESEARCH PUBLICATION */}
      {featuredPub && (
        <section className="band">
          <div className="site-container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Featured Work</span>
                <h2 className="section-title">Verified Research Output</h2>
              </div>
              <Link to="/publications" className="btn btn--ghost btn--sm">
                All Publications <ArrowRight size={15} />
              </Link>
            </div>

            <article className="card card--accent-top" style={{ display: "grid", gap: "0.85rem" }}>
              <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap", alignItems: "center" }}>
                <span className="badge">{featuredPub.pub_type || "JOURNAL"}</span>
                {featuredPub.year && <span className="badge badge--muted">{featuredPub.year}</span>}
                {featuredPub.venue && (
                  <span className="muted" style={{ fontSize: "0.86rem" }}>{featuredPub.venue}</span>
                )}
              </div>

              <h3 style={{ fontSize: "clamp(1.18rem, 2vw, 1.48rem)", margin: 0 }}>
                <Link to={`/publications/${featuredPub.slug}`} style={{ color: "var(--text)" }}>
                  {featuredPub.title}
                </Link>
              </h3>

              {featuredPub.abstract && (
                <p className="muted" style={{ margin: 0, maxWidth: "85ch", lineHeight: 1.65 }}>
                  {featuredPub.abstract.length > 260
                    ? `${featuredPub.abstract.slice(0, 257).trimEnd()}...`
                    : featuredPub.abstract}
                </p>
              )}

              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center", marginTop: "0.25rem" }}>
                <Link to={`/publications/${featuredPub.slug}`} className="btn btn--primary btn--sm">
                  <FileText size={15} /> Read Details
                </Link>
                {featuredPub.doi_url && (
                  <a
                    href={featuredPub.doi_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn--link"
                    style={{ fontSize: "0.88rem" }}
                  >
                    Publisher Record <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </article>
          </div>
        </section>
      )}

      {/* 4 — RESEARCH AREAS OVERVIEW */}
      <section className="band band--alt">
        <div className="site-container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Research Focus</span>
              <h2 className="section-title">Approved Research Areas</h2>
              <p className="section-lead">
                Explore the active interdisciplinary domains investigated by CIKI Lab investigators, fellows, and trainees.
              </p>
            </div>
            <Link to="/research/departments" className="btn btn--ghost btn--sm">
              {departments.length > 0 ? `Explore all ${departments.length} areas` : "Browse research areas"}{" "}
              <ArrowRight size={15} />
            </Link>
          </div>

          {departments.length > 0 ? (
            <div className="research-areas-grid">
              {departments.map((dept) => (
                <Link
                  key={dept.slug}
                  to={`/research/${dept.slug}`}
                  className="card"
                  style={{ color: "inherit", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.75rem" }}
                >
                  <div>
                    <div className="pill-icon" style={{ marginBottom: "0.75rem" }}>
                      <DynamicIcon name={dept.icon} size={18} />
                    </div>
                    <h3 style={{ fontSize: "1.06rem", margin: "0 0 0.4rem" }}>{dept.name}</h3>
                    <p className="muted" style={{ fontSize: "0.88rem", lineHeight: 1.55, margin: 0 }}>
                      {dept.short_desc}
                    </p>
                  </div>
                  <span className="btn--link" style={{ fontSize: "0.84rem" }}>
                    View area <ArrowRight size={14} />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="ciki-empty-state">
              Research areas are being updated. Visit <Link to="/research">Research Overview</Link> for current publications and projects.
            </div>
          )}
        </div>
      </section>

      {/* 5 — OUR TEAM (FOUR CLICKABLE GROUP LINKS) */}
      <section className="band">
        <div className="site-container">
          <div className="section-head">
            <div>
              <span className="eyebrow">People</span>
              <h2 className="section-title">Our Team</h2>
              <p className="section-lead">
                Navigate directly to our governance, faculty fellows, executive leadership, and active research contributors.
              </p>
            </div>
            <Link to="/team" className="btn btn--ghost btn--sm">
              Full Directory <ArrowRight size={15} />
            </Link>
          </div>

          <div className="our-team-grid">
            {TEAM_GROUPS.map((group) => {
              const Icon = group.icon;
              return (
                <Link key={group.title} to={group.to} className="team-group-card">
                  <div>
                    <div className="pill-icon" style={{ marginBottom: "0.85rem" }}>
                      <Icon size={18} />
                    </div>
                    <h3 style={{ fontSize: "1.12rem", margin: "0 0 0.4rem" }}>{group.title}</h3>
                    <p className="muted" style={{ fontSize: "0.88rem", lineHeight: 1.55, margin: 0 }}>
                      {group.desc}
                    </p>
                  </div>
                  <span className="btn--link" style={{ fontSize: "0.86rem" }}>
                    Open section <ArrowRight size={14} />
                  </span>
                </Link>
              );
            })}
          </div>

          {pi && (
            <div
              className="card card--accent-top our-team-spotlight"
              style={{
                marginTop: "1.5rem",
                display: "grid",
                gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 0.9fr)",
                gap: "1.5rem",
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", gap: "1.25rem", alignItems: "center", flexWrap: "wrap" }}>
                <img
                  src={pi.photo_url || "/assets/img/team/placeholder.svg"}
                  alt={pi.name}
                  width="96"
                  height="96"
                  style={{ width: 96, height: 96, borderRadius: "1rem", objectFit: "cover", border: "2px solid var(--border)", flexShrink: 0 }}
                  onError={(e) => { e.currentTarget.src = "/assets/img/team/placeholder.svg"; }}
                />
                <div style={{ flex: "1 1 260px" }}>
                  <span className="eyebrow" style={{ marginBottom: "0.25rem" }}>Principal Advisor &amp; Senior Investigator</span>
                  <h3 style={{ fontSize: "1.25rem", margin: "0 0 0.25rem" }}>
                    <Link to={`/team/${pi.slug}`} style={{ color: "var(--text)" }}>{pi.name}</Link>
                  </h3>
                  <p style={{ color: "var(--primary)", fontWeight: 600, fontSize: "0.88rem", margin: "0 0 0.45rem" }}>
                    {pi.role_title} · {pi.affiliation}
                  </p>
                  <p className="muted" style={{ fontSize: "0.88rem", lineHeight: 1.55, margin: "0 0 0.7rem" }}>
                    {Array.isArray(pi.bio) && pi.bio[0] ? `${pi.bio[0].slice(0, 180)}...` : pi.quote}
                  </p>
                  <Link to={`/team/${pi.slug}`} className="btn--link" style={{ fontSize: "0.86rem" }}>
                    View Profile <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              {showcaseMembers.length > 0 && (
                <div className="our-team-spotlight__avatars" style={{ borderLeft: "1px solid var(--border-soft)", paddingLeft: "1.25rem" }}>
                  <strong style={{ display: "block", fontSize: "0.9rem", marginBottom: "0.6rem" }}>
                    Research &amp; Advisory Community ({members.length})
                  </strong>
                  <div className="avatar-cluster" style={{ marginBlock: "0 0.85rem", justifyContent: "flex-start" }}>
                    {showcaseMembers.map((m) => (
                      <Link key={m.slug} to={`/team/${m.slug}`} title={`${m.name} — ${m.role_title}`} className="avatar-chip">
                        <img
                          src={m.photo_url || "/assets/img/team/placeholder.svg"}
                          alt={m.name}
                          onError={(e) => { e.currentTarget.src = "/assets/img/team/placeholder.svg"; }}
                        />
                      </Link>
                    ))}
                  </div>
                  <Link to="/team" className="btn--link" style={{ fontSize: "0.85rem" }}>
                    Browse all {members.length} profiles <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 6 — LAB NEWS & UPDATES */}
      {latestNews.length > 0 && (
        <section className="band band--alt">
          <div className="site-container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Updates</span>
                <h2 className="section-title">Recent News &amp; Events</h2>
              </div>
              <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                <Link to="/news" className="btn btn--ghost btn--sm">Newsroom</Link>
                <Link to="/events" className="btn btn--ghost btn--sm">Events</Link>
              </div>
            </div>

            <div className="grid-3">
              {latestNews.map((item) => (
                <article key={item.id || item.slug} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.75rem" }}>
                  <div>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginBottom: "0.6rem" }}>
                      <span className="badge">{item.category || "News"}</span>
                      {item.published_date && (
                        <span className="muted mono" style={{ fontSize: "0.78rem" }}>{item.published_date}</span>
                      )}
                    </div>
                    <h3 style={{ fontSize: "1.06rem", margin: "0 0 0.45rem" }}>{item.title}</h3>
                    <p className="muted" style={{ fontSize: "0.88rem", margin: 0, lineHeight: 1.55 }}>
                      {item.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn--link"
                    style={{ background: "none", border: "none", padding: 0, justifyContent: "flex-start" }}
                    onClick={() => setActiveStory(item)}
                  >
                    Read update <ArrowRight size={14} />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7 — CLOSING RECRUITMENT PROMPT */}
      <section className="closing-cta-band">
        <div className="site-container">
          <div className="closing-cta">
            <span
              className="badge"
              style={{
                background: "rgba(247, 247, 244, 0.14)",
                color: "#f7f7f4",
                borderColor: "rgba(247, 247, 244, 0.28)",
                marginBottom: "0.85rem",
              }}
            >
              {openPositionsCount > 0 ? `${openPositionsCount} Open Position${openPositionsCount > 1 ? "s" : ""}` : "Membership & Recruitment"}
            </span>
            <h2>Collaborate with CIKI Lab</h2>
            <p>
              Review current openings, five-grade membership eligibility criteria, and supervised research tracks before submitting an application.
            </p>
            <div style={{ display: "flex", gap: "0.9rem", justifyContent: "center", flexWrap: "wrap" }}>
              <Link to="/join" className="btn btn--hero" style={{ background: "#f7f7f4", color: "#1f2a2e" }}>
                Join CIKI Lab <ArrowRight size={18} />
              </Link>
              <Link to="/contact" className="btn btn--hero" style={{ borderColor: "rgba(247, 247, 244, 0.4)", color: "#f7f7f4" }}>
                Contact Lab <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Modal open={Boolean(activeStory)} onClose={() => setActiveStory(null)} title={activeStory?.title}>
        {activeStory && (
          <div style={{ display: "grid", gap: "1rem" }}>
            <div style={{ display: "flex", gap: "0.65rem", alignItems: "center", flexWrap: "wrap" }}>
              <span className="badge">{activeStory.category}</span>
              <span className="muted mono" style={{ fontSize: "0.82rem" }}>{activeStory.published_date}</span>
              <span className="muted" style={{ fontSize: "0.82rem" }}>By {activeStory.author_name || "CIKI Lab"}</span>
            </div>
            {activeStory.image_url && (
              <img
                src={activeStory.image_url}
                alt={activeStory.title}
                style={{ borderRadius: "0.85rem", maxHeight: 260, width: "100%", objectFit: "cover" }}
              />
            )}
            <p style={{ lineHeight: 1.75, margin: 0 }}>{activeStory.content || activeStory.summary}</p>
            {activeStory.event_location && (
              <div className="badge badge--muted">Location: {activeStory.event_location}</div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
