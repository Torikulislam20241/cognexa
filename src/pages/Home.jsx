import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  ExternalLink,
  FileText,
  GraduationCap,
  Users,
} from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";
import ConstellationCanvas from "../components/ConstellationCanvas";
import DynamicIcon from "../components/DynamicIcon";
import Modal from "../components/Modal";

const OUTPUT_CATEGORIES = [
  { type: "CONFERENCE", title: "Conference Papers", desc: "Peer-reviewed proceedings from ACL, IEEE, and MICCAI tracks." },
  { type: "JOURNAL", title: "Journal Articles", desc: "Archival research in IEEE Access, Elsevier, and ACM journals." },
  { type: "BOOK_CHAPTER", title: "Book Chapters", desc: "Invited technical chapters in Springer & academic monographs." },
  { type: "PATENT", title: "Patents & IP", desc: "Applied hardware-software co-designs and clinical filings." },
];

export default function Home() {
  const { site, departments, members, publications, newsEvents, positions, albums, stats } = useData();
  usePageMeta("Home", `${site.fullName}. ${site.tagline}`);

  const slides = site.heroSlides?.length ? site.heroSlides : [
    {
      eyebrow: site.locationBadge,
      headline: "Creating Research Pioneers",
      sub: site.tagline,
    },
  ];
  const [slideIdx, setSlideIdx] = useState(0);
  const activeSlide = slides[slideIdx % slides.length];
  const [activeStory, setActiveStory] = useState(null);

  const pi = members.find((m) => m.slug === "ishtiak-al-mamoon") || members.find((m) => m.slug === "golam-moula") || members[0];
  const topCited = [...publications].sort((a, b) => (b.citations || 0) - (a.citations || 0)).slice(0, 3);
  const latestNews = newsEvents.slice(0, 3);
  const heroPills = site.heroPills || [];
  const ticker = site.tickerItems || [];
  const universities = site.advisorUniversities || [];
  const why = site.whyWeExist || {};

  return (
    <>
      {/* 1 — HERO (7:5 Split + Orbital Emblem + 4 KPI Strip + Marquee Ticker) */}
      <section className="hero-wrap">
        {activeSlide.image && (
          <img
            src={activeSlide.image}
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.14,
              pointerEvents: "none",
            }}
          />
        )}
        <ConstellationCanvas />

        <div className="site-container intro-grid">
          <div className="intro-copy">
            <span className="badge">
              <span className="live-dot" />
              {activeSlide.eyebrow || site.locationBadge}
            </span>

            <h1 className="hero-h1">
              {activeSlide.headline?.split(" ").slice(0, -1).join(" ")}{" "}
              <span className="grad">{activeSlide.headline?.split(" ").slice(-1)[0]}</span>
            </h1>

            <p className="hero-bio">{activeSlide.sub || site.tagline}</p>

            <div className="hero-actions">
              <Link to="/research/departments" className="btn btn--primary btn--hero">
                Explore Our Research <ArrowRight size={18} />
              </Link>
              <Link to="/join" className="btn btn--ghost btn--hero">
                Join the Lab
              </Link>
            </div>

            {slides.length > 1 && (
              <div className="hero-slides-dots" role="tablist" aria-label="Hero highlights">
                {slides.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={slideIdx === idx}
                    aria-label={`Slide ${idx + 1}: ${s.headline}`}
                    className={`hero-slide-dot${slideIdx === idx ? " active" : ""}`}
                    onClick={() => setSlideIdx(idx)}
                  />
                ))}
              </div>
            )}

            {/* Clickable 4-Cell KPI Strip (AIRIL metrics + CIKI clickable routing) */}
            <div className="profile-facts">
              <Link to="/publications" className="fact-cell">
                <strong>{stats.totalPublications || publications.length}</strong>
                <span>Publications</span>
              </Link>
              <Link to="/publications" className="fact-cell">
                <strong>{stats.totalCitations || 0}</strong>
                <span>Total Citations</span>
              </Link>
              <Link to="/team" className="fact-cell">
                <strong>{stats.totalResearchers || members.length}</strong>
                <span>Researchers</span>
              </Link>
              <Link to="/research/departments" className="fact-cell">
                <strong>{stats.totalDepartments || departments.length}</strong>
                <span>Research Areas</span>
              </Link>
            </div>
          </div>

          <div className="intro-stage">
            <div className="orbit-stage">
              <div className="orbit-ring orbit-ring--1" />
              <div className="orbit-ring orbit-ring--2" />
              <div className="orbit-ring orbit-ring--3" />
              <div className="orbit-core">
                <img src="/brand/ciki-monogram.png" alt="CIKI Emblem" width="84" height="84" style={{ borderRadius: "50%" }} />
              </div>

              {heroPills.slice(0, 4).map((pill, i) => (
                <Link
                  key={pill.slug || pill.label}
                  to={`/research/${pill.slug}`}
                  className={`orbit-pill orbit-pill--${i + 1}`}
                >
                  {pill.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Scrolling AI Focus Ticker (Bottom Hero Anchor) */}
        <div className="toolbelt" aria-label="Research topics">
          <div className="marquee-track">
            {[...ticker, ...ticker].map((item, idx) => (
              <span key={`${item}-${idx}`} className="marquee-item">
                <span className="marquee-sep" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 2 — CIKI-STYLE QUICK JUMP BAR */}
      <nav className="jump-bar" aria-label="Explore Cognexa sections">
        <div className="site-container jump-bar__inner">
          <span className="eyebrow" style={{ margin: 0 }}>Explore Cognexa</span>
          <div className="jump-bar__links">
            <a href="#pi-spotlight">Leadership <ArrowDown size={13} style={{ display: "inline" }} /></a>
            <a href="#research-areas">Departments</a>
            <a href="#why-we-exist">Mission</a>
            <a href="#cited-work">Publications &amp; Patents</a>
            <a href="#news-events">News &amp; Events</a>
            <a href="#people-network">Community</a>
            <a href="#opportunities">Opportunities</a>
          </div>
        </div>
      </nav>

      {/* 3 — PRINCIPAL INVESTIGATOR SPOTLIGHT (5:7 Split) */}
      {pi && (
        <section id="pi-spotlight" className="band">
          <div className="site-container split-5-7">
            <div className="split-5-7__left">
              <div className="portrait-box">
                <img
                  src={pi.photo_url || "/assets/img/team/placeholder.svg"}
                  alt={pi.name}
                  onError={(e) => { e.currentTarget.src = "/assets/img/team/placeholder.svg"; }}
                />
              </div>
            </div>
            <div className="split-5-7__right">
              <span className="eyebrow">Principal Investigator</span>
              <h2 className="section-h2">{pi.name}</h2>
              <p className="muted" style={{ fontWeight: 600, color: "var(--primary)", marginBottom: "0.75rem" }}>
                {pi.role_title} · {pi.affiliation}
              </p>
              {pi.quote && <blockquote className="quote-block">“{pi.quote}”</blockquote>}
              <p className="muted" style={{ maxWidth: "60ch", lineHeight: 1.7 }}>
                {Array.isArray(pi.bio) ? pi.bio[0] : pi.bio}
              </p>
              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "1.25rem" }}>
                <Link to={`/team/${pi.slug}`} className="btn btn--primary btn--sm">
                  View Full Profile <ArrowRight size={15} />
                </Link>
                <Link to="/about/message" className="btn btn--ghost btn--sm">
                  Leadership Messages
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4 — RESEARCH DEPARTMENTS DIRECTORY (AIRIL Grid + CIKI Relational Links) */}
      <section id="research-areas" className="band band--alt">
        <div className="site-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "2.25rem" }}>
            <div>
              <span className="eyebrow">Research Areas &amp; Departments</span>
              <h2 className="section-h2">Interdisciplinary Research Labs</h2>
              <p className="section-lead">
                Eight specialized departments spanning medical imaging, Bengali LLMs, computer vision, cybersecurity, heritage computing, and green AI.
              </p>
            </div>
            <Link to="/research/departments" className="btn--link">
              All {departments.length} departments <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-3">
            {departments.slice(0, 6).map((d) => {
              const deptPubCount = publications.filter((p) => (p.department_slugs || []).includes(d.slug)).length;
              return (
                <Link key={d.slug} to={`/research/${d.slug}`} className="card card--accent-top" style={{ color: "inherit", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <div className="card__icon"><DynamicIcon name={d.icon} size={22} /></div>
                    <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>{d.name}</h3>
                    <p className="muted" style={{ fontSize: "0.9rem", lineHeight: 1.6 }}>{d.short_desc}</p>
                  </div>
                  <div style={{ paddingTop: "1rem", marginTop: "1rem", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.8rem" }}>
                    <span className="muted">Lead: <strong style={{ color: "var(--text)" }}>{d.lead_name}</strong></span>
                    <span className="badge badge--muted">{deptPubCount} outputs</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5 — WHY WE EXIST (36% / 1fr Split) */}
      <section id="why-we-exist" className="band">
        <div className="site-container split-36">
          <div>
            <span className="eyebrow">{why.eyebrow || "Why We Exist"}</span>
            <h2 className="section-h2">{why.heading}</h2>
            <p className="muted" style={{ lineHeight: 1.65, marginBottom: "1.5rem" }}>{why.sub}</p>

            <div style={{ display: "grid", gap: "1rem" }}>
              {(why.highlights || []).map((h) => (
                <div key={h.title} style={{ display: "flex", gap: "0.85rem", alignItems: "flex-start" }}>
                  <div className="card__icon" style={{ width: 38, height: 38, marginBottom: 0, flexShrink: 0 }}>
                    <DynamicIcon name={h.icon} size={18} />
                  </div>
                  <div>
                    <strong style={{ display: "block", fontSize: "0.95rem" }}>{h.title}</strong>
                    <small className="muted" style={{ lineHeight: 1.5 }}>{h.desc}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gap: "1rem" }}>
            {(why.pillars || []).map((p) => (
              <div key={p.num} className="pillar-row">
                <span className="pillar-num">{p.num}</span>
                <div>
                  <h3 style={{ fontSize: "1.15rem", marginBottom: "0.35rem" }}>{p.title}</h3>
                  <p className="muted" style={{ margin: 0, fontSize: "0.92rem", lineHeight: 1.6 }}>{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 — MOST CITED WORK + OUTPUT CATEGORIES (AIRIL Top 3 + CIKI 4 Tiles) */}
      <section id="cited-work" className="band band--alt">
        <div className="site-container">
          <div className="split-36">
            <div>
              <span className="eyebrow">Research Excellence</span>
              <h2 className="section-h2">Our Most Cited Work</h2>
              <p className="muted" style={{ lineHeight: 1.65, marginBottom: "1.25rem" }}>
                Peer-reviewed contributions across clinical vision, Bengali NLP, federated security, and heritage computing—each with a dedicated abstract &amp; citation profile.
              </p>
              <div style={{ display: "flex", gap: "1.5rem", marginBottom: "1.35rem" }}>
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", fontWeight: 700, color: "var(--primary)" }}>
                    {stats.totalPublications || publications.length}
                  </div>
                  <small className="muted">Published Outputs</small>
                </div>
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", fontWeight: 700, color: "var(--emerald)" }}>
                    {stats.totalCitations || 0}
                  </div>
                  <small className="muted">Total Citations</small>
                </div>
              </div>
              <Link to="/publications" className="btn btn--primary btn--sm">
                Browse All Publications <ArrowRight size={15} />
              </Link>
            </div>

            <div style={{ display: "grid", gap: "0.9rem" }}>
              {topCited.map((p, idx) => (
                <Link key={p.slug} to={`/achievements/${p.slug}`} className="ranked-paper" style={{ color: "inherit" }}>
                  <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
                    <span className="ranked-paper__rank">#{idx + 1}</span>
                    <div>
                      <h3 style={{ fontSize: "1.05rem", lineHeight: 1.35, marginBottom: "0.35rem" }}>{p.title}</h3>
                      <div className="muted" style={{ fontSize: "0.82rem" }}>
                        {p.venue} · {p.year}
                      </div>
                      <div className="muted" style={{ fontSize: "0.8rem", marginTop: "0.2rem" }}>
                        {(p.authors || []).join(", ")}
                      </div>
                    </div>
                  </div>
                  <span className="badge badge--emerald" style={{ flexShrink: 0 }}>
                    {p.citations || 0} citations
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* CIKI 4-Category Pre-Filtered Output Tiles */}
          <div className="grid-4" style={{ marginTop: "2.5rem" }}>
            {OUTPUT_CATEGORIES.map((cat) => {
              const count = publications.filter((p) => p.pub_type === cat.type).length;
              return (
                <Link key={cat.type} to={`/achievements?type=${cat.type}`} className="card" style={{ color: "inherit" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
                    <FileText size={18} color="var(--primary)" />
                    <span className="badge badge--muted">{count} items</span>
                  </div>
                  <strong style={{ display: "block", fontSize: "1rem", marginBottom: "0.25rem" }}>{cat.title}</strong>
                  <small className="muted">{cat.desc}</small>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7 — LATEST FROM COGNEXA (Bento News + Story Modal) */}
      <section id="news-events" className="band">
        <div className="site-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
            <div>
              <span className="eyebrow">Lab Updates</span>
              <h2 className="section-h2">Latest from {site.name}</h2>
            </div>
            <div style={{ display: "flex", gap: "1.25rem" }}>
              <Link to="/news" className="btn--link">All news <ArrowRight size={15} /></Link>
              <Link to="/events" className="btn--link">Events <ArrowRight size={15} /></Link>
            </div>
          </div>

          {latestNews.length > 0 && (
            <div className="bento-news">
              <article className="news-card">
                <div className="news-card__media">
                  <img src={latestNews[0].image_url || "/assets/img/hero.svg"} alt={latestNews[0].title} />
                </div>
                <div className="news-card__body">
                  <div style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
                    <span className="badge">{latestNews[0].category}</span>
                    <small className="muted mono">{latestNews[0].published_date}</small>
                  </div>
                  <h3 style={{ fontSize: "1.32rem", lineHeight: 1.25 }}>{latestNews[0].title}</h3>
                  <p className="muted" style={{ fontSize: "0.92rem", flex: 1 }}>{latestNews[0].summary}</p>
                  <button type="button" className="btn--link" style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }} onClick={() => setActiveStory(latestNews[0])}>
                    Read story <ArrowRight size={15} />
                  </button>
                </div>
              </article>

              <div className="bento-news__side">
                {latestNews.slice(1, 3).map((item) => (
                  <article key={item.slug} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.6rem" }}>
                    <div>
                      <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", marginBottom: "0.45rem" }}>
                        <span className="badge badge--muted">{item.category}</span>
                        <small className="muted mono">{item.published_date}</small>
                      </div>
                      <h3 style={{ fontSize: "1.08rem", marginBottom: "0.35rem" }}>{item.title}</h3>
                      <p className="muted" style={{ fontSize: "0.86rem", margin: 0 }}>{item.summary}</p>
                    </div>
                    <button type="button" className="btn--link" style={{ background: "none", border: "none", padding: 0, cursor: "pointer", alignSelf: "flex-start" }} onClick={() => setActiveStory(item)}>
                      Read story <ArrowRight size={15} />
                    </button>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 8 — MINDS BEHIND COGNEXA + COMMUNITY LINKS + ADVISOR UNIVERSITIES + GALLERY */}
      <section id="people-network" className="band band--alt">
        <div className="site-container">
          <div style={{ textAlign: "center", maxWidth: "700px", margin: "0 auto" }}>
            <span className="eyebrow">Our People</span>
            <h2 className="section-h2">The Minds Behind {site.name}</h2>
            <p className="muted">
              {members.length} researchers, lab leads, advisors, and trainees across {departments.length} departments — guided by collaborating faculty worldwide.
            </p>

            <div className="avatar-cluster">
              {members.filter((m) => !m.is_advisor).slice(0, 14).map((m) => (
                <Link key={m.slug} to={`/team/${m.slug}`} className="avatar-chip" title={m.name}>
                  {m.photo_url && !m.photo_url.includes("placeholder") ? (
                    <img
                      src={m.photo_url}
                      alt={m.name}
                      onError={(e) => { e.currentTarget.style.display = "none"; }}
                    />
                  ) : (
                    m.name.split(" ").filter((w) => !w.endsWith(".")).slice(0, 2).map((w) => w[0]).join("")
                  )}
                </Link>
              ))}
            </div>

            <div style={{ display: "flex", gap: "0.85rem", justifyContent: "center", flexWrap: "wrap" }}>
              <Link to="/team" className="btn btn--primary btn--sm">
                Meet the Team <ArrowRight size={15} />
              </Link>
              <Link to="/advisory-panel" className="btn btn--ghost btn--sm">
                Advisory Panel
              </Link>
              <Link to="/administration" className="btn btn--ghost btn--sm">
                Administrative Wings
              </Link>
            </div>
          </div>

          {/* CIKI Community Hub + Gallery Quick Strip */}
          <div className="grid-4" style={{ marginTop: "2.5rem" }}>
            <Link to="/team" className="card" style={{ color: "inherit" }}>
              <Users size={18} color="var(--primary)" />
              <strong style={{ display: "block", marginTop: "0.5rem" }}>Community Members</strong>
              <small className="muted">Browse by membership tier &amp; lab</small>
            </Link>
            <Link to="/advisory-panel" className="card" style={{ color: "inherit" }}>
              <GraduationCap size={18} color="var(--primary)" />
              <strong style={{ display: "block", marginTop: "0.5rem" }}>Advisory Panel</strong>
              <small className="muted">International academic mentors</small>
            </Link>
            <Link to="/policies" className="card" style={{ color: "inherit" }}>
              <BookOpen size={18} color="var(--primary)" />
              <strong style={{ display: "block", marginTop: "0.5rem" }}>Ethics &amp; Lab Policies</strong>
              <small className="muted">Integrity, authorship &amp; privacy</small>
            </Link>
            <Link to="/gallery" className="card" style={{ color: "inherit" }}>
              <Calendar size={18} color="var(--primary)" />
              <strong style={{ display: "block", marginTop: "0.5rem" }}>Photo Gallery ({albums.length})</strong>
              <small className="muted">Symposium &amp; prototyping albums</small>
            </Link>
          </div>

          {universities.length > 0 && (
            <div style={{ marginTop: "2.75rem" }}>
              <div className="eyebrow" style={{ display: "block", textAlign: "center", marginBottom: "1rem" }}>
                Our Advisors &amp; Collaborators Come From
              </div>
              <div className="toolbelt" style={{ borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                <div className="marquee-track">
                  {[...universities, ...universities].map((u, idx) => (
                    <span key={`${u}-${idx}`} className="uni-pill">{u}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 9 — CLOSING CTA BAND (136px rhythm matching torikul-islam.vercel.app) */}
      <section id="opportunities" className="closing-cta-band">
        <div className="site-container">
          <div className="closing-cta">
            <span className="badge" style={{ background: "rgba(255,255,255,0.14)", color: "#fff", borderColor: "rgba(255,255,255,0.28)", marginBottom: "0.9rem" }}>
              {positions.filter((p) => p.status === "Open").length} Open Recruitment Tracks
            </span>
            <h2>Become a research pioneer</h2>
            <p>
              Apply for membership, research fellowships, or technical wings. Accepted candidates are onboarded directly by Cognexa administrators into the role-based workspace.
            </p>
            <div style={{ display: "flex", gap: "0.9rem", justifyContent: "center", flexWrap: "wrap" }}>
              <Link to="/join" className="btn btn--hero" style={{ background: "#ffffff", color: "#0a4b46" }}>
                Apply to Join <ArrowRight size={18} />
              </Link>
              <Link to="/contact" className="btn btn--hero" style={{ borderColor: "rgba(255,255,255,0.4)", color: "#ffffff" }}>
                Get in Touch <ArrowUpRight size={18} />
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
              <span className="muted" style={{ fontSize: "0.82rem" }}>By {activeStory.author_name || "Cognexa Team"}</span>
            </div>
            {activeStory.image_url && (
              <img src={activeStory.image_url} alt={activeStory.title} style={{ borderRadius: "0.85rem", maxHeight: 260, width: "100%", objectFit: "cover" }} />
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
