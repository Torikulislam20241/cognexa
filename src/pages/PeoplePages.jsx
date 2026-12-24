import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ExternalLink, Mail, Search, SlidersHorizontal } from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";

const GROUP_ORDER = [
  "Principal Investigator",
  "Fellow Members",
  "Senior Members",
  "General Members",
  "Associate Researchers",
  "Associate Members",
  "Training Members",
  "Management & Operations",
  "Investigators & Lab Leads",
  "Research Associates",
  "Research Assistants",
  "Junior Research Assistants",
  "Interns & Research Students",
  "Advisors",
];

function MemberCard({ member, isAcademicCard = false }) {
  const fellowRole =
    member.academic_appointment && member.academic_appointment !== "Fellow, CIKI Lab"
      ? member.academic_appointment
      : member.role_title || "Faculty Fellow";
  const topBadge = isAcademicCard || member.is_academic_fellow
    ? "Fellow, CIKI Lab"
    : member.badge || member.membership_tier;
  const showTierBadge =
    !isAcademicCard &&
    member.membership_tier &&
    member.membership_tier.toLowerCase() !== String(topBadge || "").toLowerCase();

  return (
    <Link
      to={`/team/${member.slug}`}
      className="card card--accent-top"
      style={{ color: "inherit", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.75rem" }}
    >
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.9rem", marginBottom: "0.85rem" }}>
          <img
            src={member.photo_url || "/assets/img/team/placeholder.svg"}
            alt={member.name}
            width="58"
            height="58"
            style={{ width: 58, height: 58, flexShrink: 0, borderRadius: "50%", objectFit: "cover", border: "2px solid var(--border)" }}
            onError={(e) => {
              e.currentTarget.src = "/assets/img/team/placeholder.svg";
            }}
          />
          <div>
            <span className="badge" style={{ marginBottom: "0.28rem" }}>
              {topBadge}
            </span>
            <h3 style={{ fontSize: "1.08rem", lineHeight: 1.25, margin: 0 }}>{member.name}</h3>
          </div>
        </div>

        <p style={{ color: "var(--primary)", fontWeight: 600, fontSize: "0.86rem", marginBottom: "0.25rem" }}>
          {isAcademicCard || member.is_academic_fellow ? fellowRole : member.role_title}
        </p>
        <p className="muted" style={{ fontSize: "0.82rem", marginBottom: "0.5rem" }}>
          {member.affiliation}
        </p>
        {(member.sub_lab || showTierBadge) && (
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            {member.sub_lab && <span className="badge badge--muted">{member.sub_lab}</span>}
            {showTierBadge && (
              <span className="badge badge--emerald">{member.membership_tier}</span>
            )}
          </div>
        )}
      </div>

      <span className="btn--link" style={{ fontSize: "0.82rem" }}>
        Full Profile <ArrowRight size={14} />
      </span>
    </Link>
  );
}

export function TeamPage() {
  const { members, departments } = useData();
  const location = useLocation();
  usePageMeta("Our Team", "Meet the Advisory Board, Faculty Fellows, and Research Team at CIKI Lab.");

  const [tab, setTab] = useState("all"); // 'all' | 'team' | 'fellows' | 'advisors'
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState("ALL");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    if (location.hash === "#academic-members" || location.hash === "#faculty-fellow") {
      setTab("fellows");
    } else if (location.hash === "#research-team") {
      setTab((prev) => (prev === "advisors" ? "all" : prev));
    } else if (location.hash === "#advisory-board") {
      setTab("advisors");
    }
  }, [location.hash]);

  const isFellow = (m) => Boolean(m.is_academic_fellow) || m.group_name === "Faculty Fellows";
  const allFellowCount = useMemo(() => members.filter(isFellow).length, [members]);
  const allResearchCount = useMemo(
    () => members.filter((m) => !m.is_advisor && !isFellow(m)).length,
    [members]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (tab === "advisors" && !m.is_advisor) return false;
      if (tab === "fellows" && !isFellow(m)) return false;
      if (tab === "team" && (m.is_advisor || isFellow(m))) return false;
      if (tierFilter !== "ALL" && m.membership_tier !== tierFilter) return false;
      if (deptFilter !== "ALL" && !(m.department_slugs || []).includes(deptFilter)) return false;
      if (q) {
        const hay = `${m.name} ${m.role_title} ${m.affiliation} ${m.academic_appointment || ""} ${m.sub_lab || ""} ${m.wing_name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [members, tab, search, tierFilter, deptFilter]);

  const facultyFellows = useMemo(() => filtered.filter(isFellow), [filtered]);

  const grouped = useMemo(() => {
    const order = tab === "all" ? ["Advisors", ...GROUP_ORDER.filter((g) => g !== "Advisors")] : GROUP_ORDER;
    return order.map((g) => ({
      title: g === "Advisors" ? "Advisory Board" : g,
      items: filtered.filter((m) => m.group_name === g && !isFellow(m)),
    })).filter((g) => g.items.length > 0);
  }, [filtered, tab]);

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">People &amp; Community</span>
          <h1>Our Team &amp; Community Directory</h1>
          <p className="section-lead">
            Explore our Advisory Board (including Principal Advisor Ishtiak Al Mamoon), Faculty Fellows (Fellow, CIKI Lab), and Research Team across all active areas.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginTop: "1.1rem" }}>
            <Link to="/advisory-board" className="btn btn--ghost btn--sm">
              Advisory Board ({members.filter((m) => m.is_advisor).length})
            </Link>
            <Link to="/faculty-fellow" className="btn btn--ghost btn--sm">
              Faculty Fellow ({allFellowCount})
            </Link>
            <a href="#research-team" className="btn btn--ghost btn--sm" onClick={() => setTab("team")}>
              Research Team ({allResearchCount})
            </a>
          </div>

          <div style={{ marginTop: "1.25rem" }}>
            <div className="tabs">
              <button type="button" className={`tab-btn${tab === "all" ? " active" : ""}`} onClick={() => setTab("all")}>
                All People ({members.length})
              </button>
              <button type="button" className={`tab-btn${tab === "team" ? " active" : ""}`} onClick={() => setTab("team")}>
                Research Team ({allResearchCount})
              </button>
              <button type="button" className={`tab-btn${tab === "fellows" ? " active" : ""}`} onClick={() => setTab("fellows")}>
                Faculty Fellow ({allFellowCount})
              </button>
              <button type="button" className={`tab-btn${tab === "advisors" ? " active" : ""}`} onClick={() => setTab("advisors")}>
                Advisory Board ({members.filter((m) => m.is_advisor).length})
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="site-container" style={{ display: "grid", gap: "2.75rem" }}>
          <div id="research-team">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.55rem" }}>
              <div>
                <span className="eyebrow">
                  {tab === "advisors" ? "Governance & Review" : tab === "fellows" ? "Academic Leadership" : "Active Contributors & Advisors"}
                </span>
                <h2 style={{ fontSize: "1.45rem", margin: 0 }}>
                  {tab === "advisors"
                    ? "Advisory Board"
                    : tab === "fellows"
                    ? "Faculty Fellow"
                    : tab === "team"
                    ? "Research Team"
                    : "Advisory Board & Research Team"}
                </h2>
              </div>
              <span className="badge badge--muted">{filtered.length}</span>
            </div>

            <div className="filter-bar">
              <div style={{ position: "relative", flex: "1 1 260px" }}>
                <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)" }} />
                <input
                  className="input"
                  style={{ paddingLeft: "2.35rem" }}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, role, lab, or university..."
                />
              </div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setFiltersOpen((v) => !v)}>
                <SlidersHorizontal size={15} /> Filters
              </button>
            </div>

            {filtersOpen && (
              <div className="card" style={{ marginBottom: "1.5rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.9rem" }}>
                <div>
                  <label className="muted" style={{ fontSize: "0.76rem", display: "block", marginBottom: 4 }}>Membership Tier</label>
                  <select className="select" value={tierFilter} onChange={(e) => setTierFilter(e.target.value)}>
                    <option value="ALL">All Membership Tiers</option>
                    <option value="CIKI Fellow">CIKI Fellow</option>
                    <option value="Senior Researcher">Senior Researcher</option>
                    <option value="Researcher">Researcher</option>
                    <option value="Associate Researcher">Associate Researcher</option>
                    <option value="Research Trainee">Research Trainee</option>
                    <option value="General Member">General Member</option>
                    <option value="Senior Member">Senior Member</option>
                    <option value="Fellow Member">Fellow Member</option>
                    <option value="Associate Member">Associate Member</option>
                    <option value="Training Member">Training Member</option>
                  </select>
                </div>
                <div>
                  <label className="muted" style={{ fontSize: "0.76rem", display: "block", marginBottom: 4 }}>Research Area</label>
                  <select className="select" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                    <option value="ALL">All Research Areas</option>
                    {departments.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
                  </select>
                </div>
              </div>
            )}

            {tab !== "fellows" && (
              grouped.length === 0 ? (
                facultyFellows.length === 0 && (
                  <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
                    <p className="muted">No researchers matched your search.</p>
                  </div>
                )
              ) : (
                <div style={{ display: "grid", gap: "2.25rem" }}>
                  {grouped.map((g) => (
                    <div key={g.title}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.45rem" }}>
                        <h3 style={{ fontSize: "1.2rem", margin: 0 }}>{g.title}</h3>
                        <span className="badge badge--muted">{g.items.length}</span>
                      </div>
                      <div className={g.items.length === 2 ? "grid-2" : "grid-3"}>
                        {g.items.map((m) => <MemberCard key={m.slug} member={m} />)}
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>

          {(tab === "all" || tab === "fellows") && (
            <div id="academic-members">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.55rem" }}>
                <div>
                  <span className="eyebrow">Academic Faculty</span>
                  <h2 style={{ fontSize: "1.45rem", margin: 0 }}>Faculty Fellow</h2>
                  <p className="muted" style={{ fontSize: "0.88rem", margin: "0.25rem 0 0" }}>
                    University faculty appointed as <strong>Fellow, CIKI Lab</strong> contributing research leadership and mentorship.
                  </p>
                </div>
                <span className="badge badge--muted">{facultyFellows.length}</span>
              </div>
              {facultyFellows.length > 0 ? (
                <div className={facultyFellows.length === 2 ? "grid-2" : "grid-3"}>
                  {facultyFellows.map((m) => (
                    <MemberCard key={`fellow-${m.slug}`} member={m} isAcademicCard />
                  ))}
                </div>
              ) : (
                <div className="ciki-empty-state">
                  No Faculty Fellows matched your current filter.
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function FacultyFellowPage() {
  const { members } = useData();
  const fellows = useMemo(
    () =>
      members
        .filter((m) => Boolean(m.is_academic_fellow) || m.group_name === "Faculty Fellows")
        .sort((a, b) => (a.sort_order ?? 999) - (b.sort_order ?? 999)),
    [members]
  );

  usePageMeta("Faculty Fellow", "University faculty appointed as Fellow, CIKI Lab.");

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Academic Faculty</span>
          <h1>Faculty Fellow</h1>
          <p className="section-lead">
            Distinguished faculty scholars appointed as Fellow, CIKI Lab, contributing academic mentorship and collaborative research leadership.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginTop: "1rem" }}>
            <Link to="/advisory-board" className="btn btn--ghost btn--sm">
              Advisory Board
            </Link>
            <Link to="/team" className="btn btn--ghost btn--sm">
              Research Team
            </Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="site-container">
          {fellows.length > 0 ? (
            <div className={fellows.length === 2 ? "grid-2" : "grid-3"}>
              {fellows.map((m) => (
                <MemberCard key={m.slug} member={m} isAcademicCard />
              ))}
            </div>
          ) : (
            <div className="ciki-empty-state">
              Faculty Fellow appointments are currently being updated. Please check back shortly.
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function AdvisoryPanelPage() {
  const { members } = useData();
  const advisors = members.filter((m) => m.is_advisor);
  usePageMeta("Advisory Board", "International academic and clinical advisors guiding CIKI Lab.");

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Global Mentorship</span>
          <h1>Advisory Board</h1>
          <p className="section-lead">Distinguished international faculty guiding our methodology, collaborations, and ethical review standards.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginTop: "1rem" }}>
            <Link to="/faculty-fellow" className="btn btn--ghost btn--sm">
              Faculty Fellow
            </Link>
            <Link to="/team" className="btn btn--ghost btn--sm">
              Research Team
            </Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="site-container">
          {advisors.length > 0 ? (
            <div className="grid-3">
              {advisors.map((m) => <MemberCard key={m.slug} member={m} />)}
            </div>
          ) : (
            <div className="ciki-empty-state">Advisory Board profiles are awaiting formal confirmation.</div>
          )}
        </div>
      </section>
    </>
  );
}

export function MemberProfilePage({ forcedSlug = null }) {
  const { slug: routeSlug } = useParams();
  const slug = forcedSlug || routeSlug;
  const { site, members, departments, publications } = useData();
  const member = members.find((m) => m.slug === slug);
  const isFounder = member?.slug === "ishtiak-al-mamoon";
  const founderMessage = isFounder
    ? (site.leadershipMessages || []).find((m) => m.memberSlug === member.slug)
    : null;

  usePageMeta(
    isFounder ? `${member.name} — Founder & Principal Advisor` : member?.name || "Member Profile",
    member ? `${member.is_academic_fellow ? "Fellow, CIKI Lab" : member.role_title} — ${member.affiliation}` : "CIKI Lab researcher profile"
  );

  if (!member) {
    return (
      <section className="band">
        <div className="site-container">
          <h2>Member profile not found</h2>
          <Link to="/team" className="btn btn--ghost btn--sm"><ArrowLeft size={15} /> Back to Our Team</Link>
        </div>
      </section>
    );
  }

  const idx = members.findIndex((m) => m.slug === slug);
  const prev = idx > 0 ? members[idx - 1] : null;
  const next = idx < members.length - 1 ? members[idx + 1] : null;
  const memberDepts = departments.filter((d) => (member.department_slugs || []).includes(d.slug));
  const memberPubs = publications.filter((p) => (p.author_slugs || []).includes(member.slug));
  const bio = Array.isArray(member.bio) ? member.bio : member.bio ? [member.bio] : [];
  const links = member.links || {};

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <Link to={forcedSlug ? "/" : member.is_advisor ? "/advisory-panel" : "/team"} className="btn--link" style={{ marginBottom: "0.9rem" }}>
            <ArrowLeft size={15} /> {forcedSlug ? "Back to Home" : member.is_advisor ? "Advisory Board" : "All Team Members"}
          </Link>

          <div style={{ display: "flex", gap: "1.5rem", alignItems: "center", flexWrap: "wrap" }}>
            <img
              src={member.photo_url || "/assets/img/team/placeholder.svg"}
              alt={member.name}
              width="132"
              height="132"
              style={{ width: 132, height: 132, borderRadius: "1.25rem", objectFit: "cover", border: "2px solid var(--border)" }}
              onError={(e) => { e.currentTarget.src = "/assets/img/team/placeholder.svg"; }}
            />
            <div>
              <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginBottom: "0.55rem" }}>
                {isFounder && <span className="badge">Founder &amp; Principal Advisor</span>}
                {member.is_academic_fellow && <span className="badge">Fellow, CIKI Lab</span>}
                <span className="badge badge--emerald">{member.badge || member.membership_tier}</span>
                {member.wing_name && <span className="badge badge--muted">{member.wing_name}</span>}
              </div>
              <h1 style={{ margin: "0 0 0.25rem" }}>{member.name}</h1>
              <p style={{ color: "var(--primary)", fontWeight: 600, margin: "0 0 0.2rem" }}>
                {member.is_academic_fellow ? member.academic_appointment || member.role_title : member.role_title}
              </p>
              <p className="muted" style={{ margin: 0 }}>{member.affiliation}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="site-container split-36">
          <div style={{ display: "grid", gap: "1.25rem" }}>
            <div className="card">
              <span className="eyebrow">Research Profiles</span>
              <div style={{ display: "grid", gap: "0.55rem" }}>
                {links.email && (
                  <a href={`mailto:${links.email}`} className="btn btn--ghost btn--sm" style={{ justifyContent: "flex-start" }}>
                    <Mail size={15} /> {links.email}
                  </a>
                )}
                {["scholar", "orcid", "linkedin", "github", "website"].map((key) =>
                  links[key] && links[key] !== "#" ? (
                    <a key={key} href={links[key]} target="_blank" rel="noreferrer noopener" className="btn btn--ghost btn--sm" style={{ justifyContent: "space-between" }}>
                      <span style={{ textTransform: "capitalize" }}>{key === "orcid" ? "ORCID iD" : key === "scholar" ? "Google Scholar" : key}</span>
                      <ExternalLink size={14} />
                    </a>
                  ) : null
                )}
              </div>
            </div>

            {memberDepts.length > 0 && (
              <div className="card">
                <span className="eyebrow">Research Areas</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                  {memberDepts.map((d) => (
                    <Link key={d.slug} to={`/research/${d.slug}`} className="badge">{d.name}</Link>
                  ))}
                </div>
              </div>
            )}

            <Link to={`/publications?person=${member.slug}`} className="btn btn--primary btn--sm">
              View Research Contributions ({memberPubs.length})
            </Link>
          </div>

          <div style={{ display: "grid", gap: "1.5rem" }}>
            <div className="card card--accent-top">
              <span className="eyebrow">Biography</span>
              {member.quote && <blockquote className="quote-block">“{member.quote}”</blockquote>}
              {bio.length > 0 ? (
                bio.map((p, i) => <p key={i} className="muted" style={{ lineHeight: 1.75 }}>{p}</p>)
              ) : (
                <p className="muted">{member.name} serves as {member.role_title} at CIKI Lab.</p>
              )}

              {(member.interests || []).length > 0 && (
                <>
                  <span className="eyebrow" style={{ marginTop: "0.75rem" }}>Research Interests</span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                    {member.interests.map((tag) => <span key={tag} className="badge badge--muted">{tag}</span>)}
                  </div>
                </>
              )}
            </div>

            {founderMessage && (founderMessage.paragraphs || []).length > 0 && (
              <div className="card">
                <span className="eyebrow">{founderMessage.roleLabel || "Founder Message"}</span>
                {founderMessage.paragraphs.map((p, idx) => (
                  <p key={idx} className="muted" style={{ lineHeight: 1.75, marginBottom: idx === founderMessage.paragraphs.length - 1 ? 0 : "0.85rem" }}>
                    {p}
                  </p>
                ))}
              </div>
            )}

            {memberPubs.length > 0 && (
              <div className="card">
                <span className="eyebrow">Authored Publications ({memberPubs.length})</span>
                <div style={{ display: "grid", gap: "0.8rem" }}>
                  {memberPubs.map((p) => (
                    <Link key={p.slug} to={`/publications/${p.slug}`} style={{ display: "block", padding: "0.85rem", borderRadius: "0.7rem", background: "var(--surface-2)", color: "inherit" }}>
                      <div style={{ display: "flex", gap: "0.45rem", marginBottom: "0.3rem" }}>
                        <span className="badge">{p.year}</span>
                        <span className="badge badge--emerald">{p.status}</span>
                      </div>
                      <strong style={{ display: "block", marginBottom: "0.2rem" }}>{p.title}</strong>
                      <small className="muted">{p.venue}</small>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
              {prev ? <Link to={`/team/${prev.slug}`} className="btn btn--ghost btn--sm"><ArrowLeft size={14} /> {prev.name}</Link> : <span />}
              {next && <Link to={`/team/${next.slug}`} className="btn btn--ghost btn--sm">{next.name} <ArrowRight size={14} /></Link>}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function FounderPage() {
  return <MemberProfilePage forcedSlug="ishtiak-al-mamoon" />;
}
