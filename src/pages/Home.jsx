import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Shield,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";
import DynamicIcon from "../components/DynamicIcon";
import BrandLogo from "../components/BrandLogo";
import Modal from "../components/Modal";

const TEAM_GROUPS = [
  {
    title: "Advisory Board",
    desc: "International academic and clinical mentors guiding standards.",
    to: "/advisory-panel",
    icon: GraduationCap,
  },
  {
    title: "Executive Members",
    desc: "Lab leadership overseeing governance and scientific policy.",
    to: "/team#executive-members",
    icon: Shield,
  },
  {
    title: "Academic Members",
    desc: "University faculty appointed as Fellow, CIKI Lab.",
    to: "/team#academic-members",
    icon: Award,
  },
  {
    title: "Research Team",
    desc: "Investigators, senior researchers, associates, and trainees.",
    to: "/team#research-team",
    icon: Users,
  },
];

export default function Home() {
  const { site, departments, members, publications, newsEvents, positions, stats } = useData();
  usePageMeta("Home", `${site.fullName || "CIKI Lab — Center for Intelligence, Knowledge and Innovation"}. ${site.tagline}`);

  const [activeStory, setActiveStory] = useState(null);

  const visibleAreas = departments.slice(0, 6);
  const featuredPubs = [...publications]
    .sort((a, b) => (b.citations || 0) - (a.citations || 0) || (b.year || 0) - (a.year || 0))
    .slice(0, 3);
  const latestNews = newsEvents.slice(0, 3);
  const ticker = site.tickerItems || [];
  const openPositionsCount = positions.filter((p) => p.status === "Open").length;
  const focusPills = site.heroPills?.length
    ? site.heroPills.slice(0, 4)
    : departments.slice(0, 4).map((d) => ({ label: d.name, slug: d.slug }));
  const showcaseAvatars = members
    .filter((m) => m.photo_url && !m.photo_url.includes("placeholder"))
    .slice(0, 10);

  return (
    <>
      {/* 1 — AIRIL-INSPIRED BALANCED OPENING SECTION */}
      <section className="ciki-hero">
        <div className="site-container">
          <div className="ciki-hero-grid">
            <div>
              <span className="badge" style={{ marginBottom: "1rem" }}>
                <span className="live-dot" />
                {site.locationBadge || "Dhaka, Bangladesh"}
              </span>

              <h1 className="ciki-hero-title">
                {site.fullName || "CIKI Lab — Center for Intelligence, Knowledge and Innovation"}
              </h1>

              <p className="ciki-hero-lead">
                {site.tagline ||
                  "Exploring the possibilities of intelligent computing—from understanding data to building a more sustainable future."}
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

            <aside className="ciki-emblem-card" aria-label="Research focus tracks">
              <div
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: "50%",
                  background: "#f7f7f4",
                  border: "1px solid rgba(47, 107, 99, 0.25)",
                  display: "grid",
                  placeItems: "center",
                  boxShadow: "0 6px 16px rgba(31, 42, 46, 0.08)",
                }}
              >
                <BrandLogo variant="monogram" height={54} showLabel={false} />
              </div>
              <div>
                <strong style={{ display: "block", fontSize: "1.02rem", marginBottom: "0.25rem" }}>
                  Core Research Tracks
                </strong>
                <span className="muted" style={{ fontSize: "0.84rem" }}>
                  Interdisciplinary AI, heritage data, medical imaging, and sustainable computing.
                </span>
              </div>
              {focusPills.length > 0 && (
                <div className="ciki-emblem-pills">
                  {focusPills.map((pill) => (
                    <Link key={pill.slug || pill.label} to={`/research/${pill.slug}`} className="badge">
                      {pill.label}
                    </Link>
                  ))}
                </div>
              )}
            </aside>
          </div>

          {/* 4-Metric Horizontal Ribbon (AIRIL Cadence) */}
          <div className="ciki-kpi-bar" aria-label="Lab overview metrics">
            <Link to="/research/departments" className="ciki-kpi-cell">
              <div className="pill-icon"><FolderGit2 size={18} /></div>
              <div>
                <strong>{departments.length > 0 ? departments.length : "Active"}</strong>
                <span>Research Areas</span>
              </div>
            </Link>
            <Link to="/publications" className="ciki-kpi-cell">
              <div className="pill-icon"><BookOpen size={18} /></div>
              <div>
                <strong>{stats.totalPublications || publications.length}</strong>
                <span>Publications</span>
              </div>
            </Link>
            <Link to="/publications" className="ciki-kpi-cell">
              <div className="pill-icon"><TrendingUp size={18} /></div>
              <div>
                <strong>{stats.totalCitations || 0}</strong>
                <span>Citations</span>
              </div>
            </Link>
            <Link to="/team" className="ciki-kpi-cell">
              <div className="pill-icon"><Users size={18} /></div>
              <div>
                <strong>{members.length > 0 ? members.length : "Growing"}</strong>
                <span>Researchers &amp; Advisors</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Subtle Research Themes Ticker */}
      {ticker.length > 0 && (
        <div className="ciki-overview-strip" aria-label="Research themes">
          <div className="toolbelt" style={{ border: "none", background: "transparent", paddingBlock: 0 }}>
            <div className="marquee-track">
              {[...ticker, ...ticker].map((item, idx) => (
                <span key={`${item}-${idx}`} className="marquee-item">
                  <span className="marquee-sep" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2 — OUR RESEARCH AREAS (CENTERED HEADER + 3x2 BALANCED GRID) */}
      <section className="band band--alt">
        <div className="site-container">
          <div className="section-head--center">
            <span className="eyebrow eyebrow--lined">Research Areas</span>
            <h2 className="section-title" style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}>
              Our Research Areas
            </h2>
            <p className="muted" style={{ margin: "0.55rem auto 0", fontSize: "0.98rem" }}>
              Focused interdisciplinary domains where CIKI Lab researchers, fellows, and trainees collaborate on applied outcomes.
            </p>
          </div>

          {visibleAreas.length > 0 ? (
            <>
              <div className="grid-3">
                {visibleAreas.map((dept) => (
                  <Link
                    key={dept.slug}
                    to={`/research/${dept.slug}`}
                    className="card"
                    style={{
                      color: "inherit",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "1rem",
                    }}
                  >
                    <div>
                      <div className="pill-icon" style={{ marginBottom: "0.9rem" }}>
                        <DynamicIcon name={dept.icon} size={18} />
                      </div>
                      <h3 style={{ fontSize: "1.08rem", margin: "0 0 0.45rem" }}>{dept.name}</h3>
                      <p className="muted line-clamp-2" style={{ fontSize: "0.88rem", lineHeight: 1.55, margin: 0 }}>
                        {dept.short_desc}
                      </p>
                    </div>
                    <span className="btn--link" style={{ fontSize: "0.84rem" }}>
                      Explore area <ArrowRight size={14} />
                    </span>
                  </Link>
                ))}
              </div>

              <div style={{ textAlign: "center", marginTop: "2rem" }}>
                <Link to="/research/departments" className="btn btn--ghost btn--sm">
                  {departments.length > 0 ? `Explore all ${departments.length} research areas` : "Browse research areas"}{" "}
                  <ArrowRight size={15} />
                </Link>
              </div>
            </>
          ) : (
            <div className="ciki-empty-state" style={{ textAlign: "center" }}>
              Research areas are being updated. Visit <Link to="/research">Research Overview</Link> for current publications.
            </div>
          )}
        </div>
      </section>

      {/* 3 — VERIFIED RESEARCH OUTPUTS (AIRIL 2-COLUMN SPLIT + CONCISE STACK) */}
      {featuredPubs.length > 0 && (
        <section className="band">
          <div className="site-container split-36">
            <div>
              <span className="eyebrow">Research Excellence</span>
              <h2 className="section-title" style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}>
                Verified Research Outputs
              </h2>
              <p className="muted" style={{ margin: "0.65rem 0 1.35rem", lineHeight: 1.65 }}>
                Peer-reviewed datasets, journal articles, and conference contributions authored across our active labs.
              </p>

              <div style={{ display: "flex", gap: "1.75rem", marginBottom: "1.5rem" }}>
                <div>
                  <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.65rem", color: "var(--primary)", display: "block" }}>
                    {stats.totalPublications || publications.length}
                  </strong>
                  <small className="muted">Published Works</small>
                </div>
                <div>
                  <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.65rem", color: "var(--emerald)", display: "block" }}>
                    {stats.totalCitations || 0}
                  </strong>
                  <small className="muted">Total Citations</small>
                </div>
              </div>

              <Link to="/publications" className="btn btn--primary btn--sm">
                Browse all publications <ArrowRight size={15} />
              </Link>
            </div>

            <div style={{ display: "grid", gap: "0.95rem" }}>
              {featuredPubs.map((pub) => (
                <article key={pub.slug} className="card card--accent-top" style={{ padding: "1.25rem 1.4rem", display: "grid", gap: "0.55rem" }}>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                    <span className="badge">{pub.pub_type || "JOURNAL"}</span>
                    {pub.year && <span className="badge badge--muted">{pub.year}</span>}
                    {pub.venue && <span className="muted" style={{ fontSize: "0.82rem" }}>{pub.venue}</span>}
                  </div>
                  <h3 style={{ fontSize: "1.08rem", margin: 0, lineHeight: 1.35 }}>
                    <Link to={`/publications/${pub.slug}`} style={{ color: "var(--text)" }}>
                      {pub.title}
                    </Link>
                  </h3>
                  <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap", marginTop: "0.15rem" }}>
                    <Link to={`/publications/${pub.slug}`} className="btn--link" style={{ fontSize: "0.84rem" }}>
                      Read Details <ArrowRight size={14} />
                    </Link>
                    {pub.doi_url && (
                      <a href={pub.doi_url} target="_blank" rel="noreferrer noopener" className="btn--link" style={{ fontSize: "0.84rem" }}>
                        Publisher Record <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4 — OUR TEAM (CENTERED AIRIL SECTION + 4 CLEAN ROLE GROUPS) */}
      <section className="band band--alt">
        <div className="site-container">
          <div className="section-head--center">
            <span className="eyebrow eyebrow--lined">Our Team</span>
            <h2 className="section-title" style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}>
              The People Behind CIKI Lab
            </h2>
            <p className="muted" style={{ margin: "0.55rem auto 0", fontSize: "0.98rem" }}>
              {members.length > 0
                ? `${members.length} researchers, faculty fellows, and international advisors organized into four public groups.`
                : "Organized into four clear groups for governance, mentorship, faculty fellows, and daily research."}
            </p>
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
                    <h3 style={{ fontSize: "1.08rem", margin: "0 0 0.35rem" }}>{group.title}</h3>
                    <p className="muted" style={{ fontSize: "0.86rem", lineHeight: 1.5, margin: 0 }}>
                      {group.desc}
                    </p>
                  </div>
                  <span className="btn--link" style={{ fontSize: "0.84rem" }}>
                    View group <ArrowRight size={14} />
                  </span>
                </Link>
              );
            })}
          </div>

          <div style={{ textAlign: "center", marginTop: "2rem" }}>
            {showcaseAvatars.length > 0 && (
              <div className="avatar-cluster" style={{ marginBottom: "1.1rem" }}>
                {showcaseAvatars.map((m) => (
                  <Link key={m.slug} to={`/team/${m.slug}`} title={m.name} className="avatar-chip">
                    <img
                      src={m.photo_url || "/assets/img/team/placeholder.svg"}
                      alt={m.name}
                      onError={(e) => { e.currentTarget.src = "/assets/img/team/placeholder.svg"; }}
                    />
                  </Link>
                ))}
              </div>
            )}
            <Link to="/team" className="btn btn--primary btn--sm">
              Meet the Full Team <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 5 — LAB NEWS & UPDATES */}
      {latestNews.length > 0 && (
        <section className="band">
          <div className="site-container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Lab Updates</span>
                <h2 className="section-title" style={{ fontSize: "clamp(1.65rem, 2.8vw, 2.2rem)" }}>
                  Recent News &amp; Events
                </h2>
              </div>
              <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                <Link to="/news" className="btn btn--ghost btn--sm">All News</Link>
                <Link to="/events" className="btn btn--ghost btn--sm">Events</Link>
              </div>
            </div>

            <div className="grid-3">
              {latestNews.map((item) => (
                <article key={item.id || item.slug} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.8rem" }}>
                  <div>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginBottom: "0.6rem" }}>
                      <span className="badge">{item.category || "News"}</span>
                      {item.published_date && (
                        <span className="muted mono" style={{ fontSize: "0.78rem" }}>{item.published_date}</span>
                      )}
                    </div>
                    <h3 style={{ fontSize: "1.05rem", margin: "0 0 0.45rem", lineHeight: 1.35 }}>{item.title}</h3>
                    <p className="muted line-clamp-2" style={{ fontSize: "0.86rem", margin: 0, lineHeight: 1.55 }}>
                      {item.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn--link"
                    style={{ background: "none", border: "none", padding: 0, justifyContent: "flex-start" }}
                    onClick={() => setActiveStory(item)}
                  >
                    Read story <ArrowRight size={14} />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6 — AIRIL-STYLE COMPACT HORIZONTAL CTA BANNER */}
      <section className="closing-cta-band" style={{ paddingTop: "1rem", paddingBottom: "4.5rem" }}>
        <div className="site-container">
          <div className="closing-cta closing-cta--horizontal">
            <div>
              <span
                className="badge"
                style={{
                  background: "rgba(247, 247, 244, 0.14)",
                  color: "#f7f7f4",
                  borderColor: "rgba(247, 247, 244, 0.28)",
                  marginBottom: "0.65rem",
                }}
              >
                <Sparkles size={13} />{" "}
                {openPositionsCount > 0
                  ? `${openPositionsCount} Open Recruitment Call${openPositionsCount > 1 ? "s" : ""}`
                  : "Membership & Recruitment"}
              </span>
              <h2>Collaborate with CIKI Lab</h2>
              <p>
                Review open tracks and five-grade membership criteria before applying to join our research community.
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
              <Link to="/join" className="btn btn--hero" style={{ background: "#f7f7f4", color: "#1f2a2e" }}>
                Join CIKI Lab <ArrowRight size={18} />
              </Link>
              <Link to="/contact" className="btn btn--hero" style={{ borderColor: "rgba(247, 247, 244, 0.42)", color: "#f7f7f4" }}>
                Get in Touch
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
