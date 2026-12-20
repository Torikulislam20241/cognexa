import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ExternalLink, Mail, Search, SlidersHorizontal } from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";

const GROUP_ORDER = [
  "Principal Investigator",
  "Fellow Members",
  "Senior Members",
  "General Members",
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

function MemberCard({ member }) {
  return (
    <Link to={`/team/${member.slug}`} className="card card--accent-top" style={{ color: "inherit", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.75rem" }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.9rem", marginBottom: "0.85rem" }}>
          <img
            src={member.photo_url || "/assets/img/team/placeholder.svg"}
            alt={member.name}
            width="58"
            height="58"
            style={{ width: 58, height: 58, borderRadius: "50%", objectFit: "cover", border: "2px solid var(--border)" }}
            onError={(e) => { e.currentTarget.src = "/assets/img/team/placeholder.svg"; }}
          />
          <div>
            <span className="badge" style={{ marginBottom: "0.25rem" }}>{member.badge || member.membership_tier}</span>
            <h3 style={{ fontSize: "1.08rem", margin: 0 }}>{member.name}</h3>
          </div>
        </div>
        <p style={{ color: "var(--primary)", fontWeight: 600, fontSize: "0.86rem", marginBottom: "0.25rem" }}>{member.role_title}</p>
        <p className="muted" style={{ fontSize: "0.82rem", marginBottom: "0.5rem" }}>{member.affiliation}</p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {member.sub_lab && <span className="badge badge--muted">{member.sub_lab}</span>}
          {member.membership_tier && <span className="badge badge--emerald">{member.membership_tier}</span>}
        </div>
      </div>

      <span className="btn--link" style={{ fontSize: "0.82rem" }}>
        Full Profile <ArrowRight size={14} />
      </span>
    </Link>
  );
}

export function TeamPage() {
  const { members, departments } = useData();
  usePageMeta("Research Team", "Meet the researchers, leads, advisors, and trainees behind Cognexa.");

  const [tab, setTab] = useState("team"); // 'team' | 'advisors'
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState("ALL");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (tab === "advisors" && !m.is_advisor) return false;
      if (tab === "team" && m.is_advisor) return false;
      if (tierFilter !== "ALL" && m.membership_tier !== tierFilter) return false;
      if (deptFilter !== "ALL" && !(m.department_slugs || []).includes(deptFilter)) return false;
      if (q) {
        const hay = `${m.name} ${m.role_title} ${m.affiliation} ${m.sub_lab || ""} ${m.wing_name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [members, tab, search, tierFilter, deptFilter]);

  const grouped = useMemo(() => {
    return GROUP_ORDER.map((g) => ({
      title: g,
      items: filtered.filter((m) => m.group_name === g),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">People &amp; Community</span>
          <h1>Research Team &amp; Membership Directory</h1>
          <p className="section-lead">Search across hierarchy groups, membership tiers, and research departments—every member has an individual profile.</p>
          <div style={{ marginTop: "1.25rem" }}>
            <div className="tabs">
              <button type="button" className={`tab-btn${tab === "team" ? " active" : ""}`} onClick={() => setTab("team")}>
                Members ({members.filter((m) => !m.is_advisor).length})
              </button>
              <button type="button" className={`tab-btn${tab === "advisors" ? " active" : ""}`} onClick={() => setTab("advisors")}>
                Advisory Panel ({members.filter((m) => m.is_advisor).length})
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="site-container">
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
                  <option value="Principal Investigator">Principal Investigator</option>
                  <option value="Fellow Member">Fellow Member</option>
                  <option value="Senior Member">Senior Member</option>
                  <option value="General Member">General Member</option>
                  <option value="Associate Member">Associate Member</option>
                  <option value="Training Member">Training Member</option>
                </select>
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem", display: "block", marginBottom: 4 }}>Department</label>
                <select className="select" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                  <option value="ALL">All Departments</option>
                  {departments.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
                </select>
              </div>
            </div>
          )}

          {grouped.length === 0 ? (
            <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
              <p className="muted">No researchers matched your search.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "2.5rem" }}>
              {grouped.map((g) => (
                <div key={g.title}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.55rem" }}>
                    <h2 style={{ fontSize: "1.45rem", margin: 0 }}>{g.title}</h2>
                    <span className="badge badge--muted">{g.items.length}</span>
                  </div>
                  <div className="grid-3">
                    {g.items.map((m) => <MemberCard key={m.slug} member={m} />)}
                  </div>
                </div>
              ))}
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
  usePageMeta("Advisory Panel", "International academic and clinical advisors guiding Cognexa.");

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Global Mentorship</span>
          <h1>Advisory Panel</h1>
          <p className="section-lead">Distinguished international faculty guiding our methodology, collaborations, and ethical review standards.</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container grid-3">
          {advisors.map((m) => <MemberCard key={m.slug} member={m} />)}
        </div>
      </section>
    </>
  );
}

export function MemberProfilePage() {
  const { slug } = useParams();
  const { members, departments, publications } = useData();
  const member = members.find((m) => m.slug === slug);

  usePageMeta(member?.name || "Member Profile", member ? `${member.role_title} — ${member.affiliation}` : "Cognexa researcher profile");

  if (!member) {
    return (
      <section className="band">
        <div className="site-container">
          <h2>Member profile not found</h2>
          <Link to="/team" className="btn btn--ghost btn--sm"><ArrowLeft size={15} /> Back to Team</Link>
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
          <Link to={member.is_advisor ? "/advisory-panel" : "/team"} className="btn--link" style={{ marginBottom: "0.9rem" }}>
            <ArrowLeft size={15} /> {member.is_advisor ? "Advisory Panel" : "All Team Members"}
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
                <span className="badge">{member.badge || member.group_name}</span>
                <span className="badge badge--emerald">{member.membership_tier}</span>
                {member.wing_name && <span className="badge badge--muted">{member.wing_name}</span>}
              </div>
              <h1 style={{ margin: "0 0 0.25rem" }}>{member.name}</h1>
              <p style={{ color: "var(--primary)", fontWeight: 600, margin: "0 0 0.2rem" }}>{member.role_title}</p>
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
                <span className="eyebrow">Research Departments</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                  {memberDepts.map((d) => (
                    <Link key={d.slug} to={`/research/${d.slug}`} className="badge">{d.name}</Link>
                  ))}
                </div>
              </div>
            )}

            <Link to={`/achievements?person=${member.slug}`} className="btn btn--primary btn--sm">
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
                <p className="muted">{member.name} serves as {member.role_title} at Cognexa.</p>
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

            {memberPubs.length > 0 && (
              <div className="card">
                <span className="eyebrow">Authored Publications ({memberPubs.length})</span>
                <div style={{ display: "grid", gap: "0.8rem" }}>
                  {memberPubs.map((p) => (
                    <Link key={p.slug} to={`/achievements/${p.slug}`} style={{ display: "block", padding: "0.85rem", borderRadius: "0.7rem", background: "var(--surface-2)", color: "inherit" }}>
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
