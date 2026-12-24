import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Shield,
  Users,
} from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";
import BrandLogo from "../components/BrandLogo";
import Modal from "../components/Modal";

const TEAM_GROUPS = [
  {
    title: "Advisory Board",
    sub: "External scholars and clinical mentors providing strategic review",
    to: "/advisory-panel",
    icon: GraduationCap,
  },
  {
    title: "Executive Members",
    sub: "Lab leadership overseeing governance and scientific policy",
    to: "/team#executive-members",
    icon: Shield,
  },
  {
    title: "Academic Members",
    sub: "University faculty appointed as Fellow, CIKI Lab",
    to: "/team#academic-members",
    icon: Award,
  },
  {
    title: "Research Team",
    sub: "Investigators, senior researchers, associates, and trainees",
    to: "/team#research-team",
    icon: Users,
  },
];

export default function Home() {
  const { site, departments, members, publications, newsEvents, positions } = useData();
  usePageMeta("Home", `${site.fullName || "CIKI Lab — Center for Intelligence, Knowledge and Innovation"}. ${site.tagline}`);

  const [updateTab, setUpdateTab] = useState("publication"); // 'publication' | 'areas' | 'news'
  const [activeStory, setActiveStory] = useState(null);

  const featuredPub =
    publications.find((p) => (p.slug || "").includes("coins") || (p.title || "").toLowerCase().includes("coins")) ||
    publications.find((p) => p.doi_url) ||
    publications[0];
  const founder =
    members.find((m) => m.slug === "ishtiak-al-mamoon") ||
    members.find((m) => (m.wing_role || "").toLowerCase().includes("principal advisor")) ||
    members.find((m) => m.is_advisor);
  const latestNews = newsEvents[0];
  const openPositionsCount = positions.filter((p) => p.status === "Open").length;
  const collaborators = site.advisorUniversities || [];

  return (
    <>
      {/* 1 — STATIC RESTRAINED OPENING SECTION */}
      <section className="amirl-hero">
        <div className="site-container amirl-hero__inner">
          <span className="badge" style={{ marginBottom: "1.1rem" }}>
            <span className="live-dot" />
            {site.locationBadge || "Center for Intelligence, Knowledge and Innovation · Dhaka, Bangladesh"}
          </span>

          <h1 className="amirl-hero__title">
            {site.fullName || "CIKI Lab — Center for Intelligence, Knowledge and Innovation"}
          </h1>

          <p className="amirl-hero__lead">
            {site.tagline ||
              "Exploring the possibilities of intelligent computing—from understanding data to building a more sustainable future."}
          </p>

          <div className="amirl-hero__actions">
            <Link to="/research" className="btn btn--primary btn--hero">
              Explore Research <ArrowRight size={18} />
            </Link>
            <Link to="/join" className="btn btn--ghost btn--hero">
              Join CIKI Lab
            </Link>
          </div>
        </div>
      </section>

      {/* 2 — ABOUT CIKI LAB (AMIR.ORG 50/50 BOXED INTRO + SEAL) */}
      <section className="band">
        <div className="site-container">
          <div className="amirl-about-box">
            <div className="amirl-about-copy">
              <span className="eyebrow" style={{ marginBottom: 0 }}>About Us</span>
              <h2 className="section-title" style={{ fontSize: "clamp(1.7rem, 3vw, 2.25rem)" }}>
                About CIKI Lab
              </h2>
              <p className="muted" style={{ fontSize: "1rem", lineHeight: 1.7, margin: 0 }}>
                Founded in 2023, CIKI Lab (Center for Intelligence, Knowledge and Innovation) is a collaborative research
                laboratory advancing artificial intelligence, computational data systems, biomedical imaging, digital
                heritage, and sustainable technologies alongside international academic mentors.
              </p>
              <Link to="/about" className="btn btn--primary btn--sm" style={{ marginTop: "0.35rem" }}>
                Read More <ArrowRight size={15} />
              </Link>
            </div>

            <div className="amirl-about-seal" aria-label="CIKI Lab Identity Seal">
              <BrandLogo variant="auto" showLabel={false} height={32} />
              <span className="muted mono" style={{ fontSize: "0.7rem", letterSpacing: "0.08em" }}>
                SINCE {site.established || "2023"} · DHAKA
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3 — FOUNDER & PRINCIPAL ADVISOR SHORT PROFILE (FULL-BLEED LEFT PORTRAIT) */}
      {founder && (
        <section id="founder" className="band band--alt">
          <div className="site-container">
            <article className="amirl-founder-box">
              <div className="amirl-founder-media">
                <img
                  src={founder.photo_url || "/assets/img/team/placeholder.svg"}
                  alt={founder.name}
                  className="amirl-founder-photo"
                  onError={(e) => {
                    e.currentTarget.src = "/assets/img/team/placeholder.svg";
                  }}
                />
              </div>
              <div className="amirl-founder-content">
                <span className="eyebrow" style={{ marginBottom: 0 }}>
                  Founder &amp; Principal Advisor
                </span>
                <h2 className="amirl-founder-name">{founder.name}</h2>
                <p style={{ color: "var(--primary)", fontWeight: 600, fontSize: "0.95rem", margin: 0 }}>
                  {founder.role_title} · {founder.affiliation}
                </p>
                {founder.quote && (
                  <blockquote className="quote-block" style={{ marginBlock: "0.25rem", width: "100%" }}>
                    “{founder.quote}”
                  </blockquote>
                )}
                {Array.isArray(founder.bio) && founder.bio[0] && (
                  <p className="muted" style={{ margin: 0, lineHeight: 1.68, fontSize: "0.96rem", maxWidth: "60ch" }}>
                    {founder.bio[0].length > 235
                      ? `${founder.bio[0].slice(0, 235).replace(/\s+\S*$/, "").trimEnd()}...`
                      : founder.bio[0]}
                  </p>
                )}
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.45rem" }}>
                  <Link to="/founder" className="btn btn--primary btn--sm">
                    View Dedicated Profile <ArrowRight size={15} />
                  </Link>
                  <Link to="/about/message" className="btn btn--ghost btn--sm">
                    Leadership Message
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </section>
      )}

      {/* 4 — OUR TEAM (AMIR.ORG CLEAN ICON + TITLE LIST) */}
      <section className="band">
        <div className="site-container">
          <div className="section-head--center" style={{ marginBottom: "1rem" }}>
            <h2 className="section-title" style={{ fontSize: "clamp(1.75rem, 3vw, 2.3rem)" }}>
              Our Team
            </h2>
            <p className="muted" style={{ margin: "0.45rem auto 0", fontSize: "0.96rem" }}>
              Explore our governance, faculty fellows, advisory mentors, and active researchers across four clear groups.
            </p>
            <div className="amirl-rule-dot" aria-hidden="true">
              <span />
            </div>
          </div>

          <div className="amirl-team-list">
            {TEAM_GROUPS.map((group) => {
              const Icon = group.icon;
              return (
                <Link key={group.title} to={group.to} className="amirl-team-row">
                  <div className="amirl-team-row__left">
                    <div className="pill-icon">
                      <Icon size={18} />
                    </div>
                    <div>
                      <div className="amirl-team-row__title">{group.title}</div>
                      <div className="amirl-team-row__sub">{group.sub}</div>
                    </div>
                  </div>
                  <ChevronRight size={18} color="var(--primary)" />
                </Link>
              );
            })}
          </div>

          <div style={{ textAlign: "center", marginTop: "1.75rem" }}>
            <Link to="/team" className="btn btn--ghost btn--sm">
              {members.length > 0 ? `View Full Directory (${members.length} Members & Advisors)` : "Open Team Directory"}{" "}
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 5 — RECENT UPDATES (AMIR.ORG 3-TAB SHOWCASE: PUBLICATION / AREAS / NEWS) */}
      <section className="band band--alt">
        <div className="site-container">
          <div className="section-head--center" style={{ marginBottom: "1rem" }}>
            <h2 className="section-title" style={{ fontSize: "clamp(1.75rem, 3vw, 2.3rem)" }}>
              Recent Updates
            </h2>
            <p className="muted" style={{ margin: "0.45rem auto 0", fontSize: "0.96rem" }}>
              Featured research output, approved research domains, and recent announcements from CIKI Lab.
            </p>
            <div className="amirl-rule-dot" aria-hidden="true">
              <span />
            </div>
          </div>

          <div className="amirl-updates-grid">
            <div className="amirl-updates-tabs" role="tablist" aria-label="Homepage highlights">
              <button
                type="button"
                role="tab"
                aria-selected={updateTab === "publication"}
                className={`amirl-tab-btn${updateTab === "publication" ? " active" : ""}`}
                onClick={() => setUpdateTab("publication")}
              >
                <span>Featured Publication</span>
                <ChevronRight size={18} />
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={updateTab === "areas"}
                className={`amirl-tab-btn${updateTab === "areas" ? " active" : ""}`}
                onClick={() => setUpdateTab("areas")}
              >
                <span>Approved Research Areas</span>
                <ChevronRight size={18} />
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={updateTab === "news"}
                className={`amirl-tab-btn${updateTab === "news" ? " active" : ""}`}
                onClick={() => setUpdateTab("news")}
              >
                <span>Latest News &amp; Events</span>
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="amirl-updates-panel" role="tabpanel">
              {updateTab === "publication" && featuredPub && (
                <>
                  <div style={{ display: "grid", gap: "0.75rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                      <span className="badge">{featuredPub.pub_type || "JOURNAL"}</span>
                      {featuredPub.year && <span className="badge badge--muted">{featuredPub.year}</span>}
                      {featuredPub.venue && <span className="muted" style={{ fontSize: "0.85rem" }}>{featuredPub.venue}</span>}
                    </div>
                    <h3 style={{ fontSize: "clamp(1.2rem, 2vw, 1.48rem)", margin: 0, lineHeight: 1.3 }}>
                      <Link to={`/publications/${featuredPub.slug}`} style={{ color: "var(--text)" }}>
                        {featuredPub.title}
                      </Link>
                    </h3>
                    {featuredPub.abstract && (
                      <p className="muted line-clamp-2" style={{ margin: 0, lineHeight: 1.65 }}>
                        {featuredPub.abstract}
                      </p>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap", alignItems: "center" }}>
                    <Link to={`/publications/${featuredPub.slug}`} className="btn btn--primary btn--sm">
                      Read More <ArrowRight size={14} />
                    </Link>
                    {featuredPub.doi_url && (
                      <a
                        href={featuredPub.doi_url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="btn--link"
                        style={{ fontSize: "0.86rem" }}
                      >
                        Publisher Record <ExternalLink size={14} />
                      </a>
                    )}
                    <Link to="/publications" className="btn--link" style={{ fontSize: "0.86rem", marginLeft: "auto" }}>
                      All Publications ({publications.length}) <ArrowRight size={14} />
                    </Link>
                  </div>
                </>
              )}

              {updateTab === "areas" && (
                <>
                  <div style={{ display: "grid", gap: "0.85rem" }}>
                    <span className="eyebrow" style={{ margin: 0 }}>
                      {departments.length > 0 ? `${departments.length} Approved Domains` : "Research Focus"}
                    </span>
                    <h3 style={{ fontSize: "clamp(1.2rem, 2vw, 1.45rem)", margin: 0 }}>
                      Interdisciplinary Research Tracks
                    </h3>
                    <p className="muted" style={{ margin: 0, lineHeight: 1.6 }}>
                      Investigators and trainees collaborate across specialized domains spanning computational intelligence, imaging, cultural heritage, and green computing.
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                      {departments.map((d) => (
                        <Link key={d.slug} to={`/research/${d.slug}`} className="badge">
                          {d.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
                    <Link to="/research/departments" className="btn btn--primary btn--sm">
                      {departments.length > 0 ? `Explore All ${departments.length} Areas` : "Browse Research Areas"}{" "}
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </>
              )}

              {updateTab === "news" && (
                latestNews ? (
                  <>
                    <div style={{ display: "grid", gap: "0.75rem" }}>
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                        <span className="badge">{latestNews.category || "News"}</span>
                        {latestNews.published_date && (
                          <span className="muted mono" style={{ fontSize: "0.82rem" }}>{latestNews.published_date}</span>
                        )}
                      </div>
                      <h3 style={{ fontSize: "clamp(1.2rem, 2vw, 1.45rem)", margin: 0, lineHeight: 1.3 }}>
                        {latestNews.title}
                      </h3>
                      <p className="muted line-clamp-2" style={{ margin: 0, lineHeight: 1.65 }}>
                        {latestNews.summary}
                      </p>
                    </div>
                    <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap", alignItems: "center" }}>
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => setActiveStory(latestNews)}
                      >
                        Read Story <ArrowRight size={14} />
                      </button>
                      <Link to="/news" className="btn--link" style={{ fontSize: "0.86rem" }}>
                        Newsroom <ArrowRight size={14} />
                      </Link>
                      <Link to="/events" className="btn--link" style={{ fontSize: "0.86rem" }}>
                        Events <ArrowRight size={14} />
                      </Link>
                    </div>
                  </>
                ) : (
                  <p className="muted" style={{ margin: 0 }}>Visit <Link to="/news">Newsroom</Link> for lab announcements.</p>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6 — COLLABORATED UNIVERSITIES & ADVISORS (AMIR.ORG PARTNERS BAND) */}
      {collaborators.length > 0 && (
        <section className="band">
          <div className="site-container">
            <div className="section-head--center" style={{ marginBottom: "1rem" }}>
              <h2 className="section-title" style={{ fontSize: "clamp(1.65rem, 2.8vw, 2.15rem)" }}>
                Collaborators &amp; Partner Institutions
              </h2>
              <div className="amirl-rule-dot" aria-hidden="true">
                <span />
              </div>
            </div>

            <div className="amirl-partners-row">
              {collaborators.map((uni) => (
                <span key={uni} className="uni-pill">
                  {uni}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6 — CLEAN BOTTOM JOIN CIKI LAB CTA */}
      <section className="closing-cta-band" style={{ paddingBlock: "3.5rem" }}>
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
                {openPositionsCount > 0
                  ? `${openPositionsCount} Open Recruitment Track${openPositionsCount > 1 ? "s" : ""}`
                  : "Membership & Recruitment"}
              </span>
              <h2>Join CIKI Lab</h2>
              <p>
                Review open positions and five-grade membership criteria before submitting an application.
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
              <Link to="/join" className="btn btn--hero" style={{ background: "#f7f7f4", color: "#1f2a2e" }}>
                Join CIKI Lab <ArrowRight size={18} />
              </Link>
              <Link to="/contact" className="btn btn--hero" style={{ borderColor: "rgba(247, 247, 244, 0.42)", color: "#f7f7f4" }}>
                Contact Lab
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
