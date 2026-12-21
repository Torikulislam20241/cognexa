import { useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal, Users } from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";
import DynamicIcon from "../components/DynamicIcon";

export function ResearchOverviewPage() {
  const { departments, publications } = useData();
  usePageMeta("Research & Innovation", "Explore Cognexa research departments and latest publications.");
  const [tab, setTab] = useState("areas"); // 'areas' | 'latest'
  const [queryText, setQueryText] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [yearFilter, setYearFilter] = useState("");

  const filteredPubs = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return publications.filter((p) => {
      if (typeFilter !== "ALL" && p.pub_type !== typeFilter) return false;
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (deptFilter !== "ALL" && !(p.department_slugs || []).includes(deptFilter)) return false;
      if (yearFilter && String(p.year) !== String(yearFilter)) return false;
      if (q) {
        const hay = `${p.title} ${p.venue} ${(p.authors || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [publications, queryText, typeFilter, statusFilter, deptFilter, yearFilter]);

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Research &amp; Innovation</span>
          <h1>Research Areas &amp; Latest Outputs</h1>
          <p className="section-lead">Navigate specialized research departments or filter across peer-reviewed journals, conferences, chapters, and patents.</p>
          <div style={{ marginTop: "1.25rem", display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
            <div className="tabs">
              <button type="button" className={`tab-btn${tab === "areas" ? " active" : ""}`} onClick={() => setTab("areas")}>
                Research Departments ({departments.length})
              </button>
              <button type="button" className={`tab-btn${tab === "latest" ? " active" : ""}`} onClick={() => setTab("latest")}>
                Latest Research ({publications.length})
              </button>
            </div>
            <Link to="/research/departments" className="btn btn--ghost btn--sm">
              Full Departments Directory <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="site-container">
          {tab === "areas" ? (
            <div className="grid-2">
              {departments.map((d) => {
                const count = publications.filter((p) => (p.department_slugs || []).includes(d.slug)).length;
                return (
                  <article key={d.slug} className="card card--accent-top" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                        <div className="card__icon"><DynamicIcon name={d.icon} size={22} /></div>
                        <span className="badge badge--muted">{count} outputs</span>
                      </div>
                      <h2 style={{ fontSize: "1.35rem", marginBottom: "0.45rem" }}>{d.name}</h2>
                      <p className="muted" style={{ fontSize: "0.94rem", lineHeight: 1.65 }}>{d.description || d.short_desc}</p>
                      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                        {(d.tags || []).map((t) => <span key={t} className="badge">{t}</span>)}
                      </div>
                    </div>
                    <div style={{ paddingTop: "0.9rem", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                      <span className="muted" style={{ fontSize: "0.84rem" }}>Lead: <strong style={{ color: "var(--text)" }}>{d.lead_name}</strong></span>
                      <div style={{ display: "flex", gap: "0.75rem" }}>
                        <Link to={`/research/${d.slug}/researchers`} className="btn--link" style={{ fontSize: "0.84rem" }}>Researchers</Link>
                        <Link to={`/research/${d.slug}`} className="btn--link" style={{ fontSize: "0.84rem" }}>Department Hub <ArrowRight size={14} /></Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div>
              <div className="filter-bar">
                <div style={{ position: "relative", flex: "1 1 280px" }}>
                  <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)" }} />
                  <input
                    className="input"
                    style={{ paddingLeft: "2.35rem" }}
                    value={queryText}
                    onChange={(e) => setQueryText(e.target.value)}
                    placeholder="Title, author, or venue..."
                  />
                </div>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setFiltersOpen((v) => !v)}>
                  <SlidersHorizontal size={15} /> Filters
                </button>
              </div>

              {filtersOpen && (
                <div className="card" style={{ marginBottom: "1.5rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.9rem" }}>
                  <div>
                    <label className="muted" style={{ fontSize: "0.76rem", display: "block", marginBottom: 4 }}>Type</label>
                    <select className="select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                      <option value="ALL">All Types</option>
                      <option value="JOURNAL">Journal Article</option>
                      <option value="CONFERENCE">Conference Paper</option>
                      <option value="BOOK_CHAPTER">Book Chapter</option>
                      <option value="PATENT">Patent</option>
                    </select>
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.76rem", display: "block", marginBottom: 4 }}>Research Status</label>
                    <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                      <option value="ALL">All Statuses</option>
                      <option value="Published online">Published online</option>
                      <option value="Published">Published</option>
                      <option value="Accepted">Accepted</option>
                      <option value="Under review">Under review</option>
                      <option value="Filed">Filed</option>
                    </select>
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.76rem", display: "block", marginBottom: 4 }}>Department</label>
                    <select className="select" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                      <option value="ALL">All Departments</option>
                      {departments.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.76rem", display: "block", marginBottom: 4 }}>Year</label>
                    <input className="input" type="number" min="2012" max="2031" value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} placeholder="e.g. 2025" />
                  </div>
                </div>
              )}

              <div style={{ display: "grid", gap: "1rem" }}>
                {filteredPubs.map((p) => (
                  <Link key={p.slug} to={`/achievements/${p.slug}`} className="card" style={{ color: "inherit", display: "block" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.45rem" }}>
                      <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                        <span className="badge">{p.pub_type}</span>
                        <span className="badge badge--emerald">{p.status}</span>
                        <span className="badge badge--muted">{p.year}</span>
                      </div>
                      <span className="badge badge--muted">{p.citations || 0} citations</span>
                    </div>
                    <h3 style={{ fontSize: "1.14rem", marginBottom: "0.35rem" }}>{p.title}</h3>
                    <p className="muted" style={{ fontSize: "0.86rem", marginBottom: "0.25rem" }}>{(p.authors || []).join(", ")}</p>
                    <small className="muted">{p.venue}</small>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function DepartmentsDirectoryPage() {
  const { departments, members, publications } = useData();
  const [search, setSearch] = useState("");
  usePageMeta("Research Departments", "Search all research departments at Cognexa.");

  const filtered = departments.filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${d.name} ${d.short_desc} ${d.lead_name} ${(d.tags || []).join(" ")}`.toLowerCase().includes(q);
  });

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Directory</span>
          <h1>Research Departments</h1>
          <p className="section-lead">Explore each department's active investigators, labs, and peer-reviewed contributions.</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container">
          <div className="filter-bar">
            <div style={{ position: "relative", maxWidth: 420, width: "100%" }}>
              <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)" }} />
              <input
                className="input"
                style={{ paddingLeft: "2.35rem" }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search departments, topics, or leads..."
              />
            </div>
          </div>

          <div className="grid-2">
            {filtered.map((d) => {
              const deptMembers = members.filter((m) => (m.department_slugs || []).includes(d.slug));
              const deptPubs = publications.filter((p) => (p.department_slugs || []).includes(d.slug));
              return (
                <div key={d.slug} className="card card--accent-top">
                  <div className="card__icon"><DynamicIcon name={d.icon} size={22} /></div>
                  <h2 style={{ fontSize: "1.32rem", marginBottom: "0.45rem" }}>{d.name}</h2>
                  <p className="muted" style={{ fontSize: "0.92rem", lineHeight: 1.6 }}>{d.description || d.short_desc}</p>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                    <span className="badge badge--muted">{deptMembers.length} researchers</span>
                    <span className="badge badge--emerald">{deptPubs.length} publications</span>
                  </div>
                  <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                    <Link to={`/research/${d.slug}`} className="btn btn--primary btn--sm">Department Hub</Link>
                    <Link to={`/research/${d.slug}/researchers`} className="btn btn--ghost btn--sm">Researchers</Link>
                    <Link to={`/research/${d.slug}/research`} className="btn btn--ghost btn--sm">Outputs</Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

export function DepartmentDetailPage() {
  const { slug } = useParams();
  const location = useLocation();
  const { departments, members, publications } = useData();
  const dept = departments.find((d) => d.slug === slug);

  const subTab = location.pathname.endsWith("/researchers")
    ? "researchers"
    : location.pathname.endsWith("/research")
    ? "research"
    : "overview";

  usePageMeta(dept?.name || "Department", dept?.short_desc || "Cognexa research department.");

  if (!dept) {
    return (
      <section className="band">
        <div className="site-container">
          <h2>Department not found</h2>
          <Link to="/research/departments" className="btn btn--ghost btn--sm"><ArrowLeft size={15} /> All Departments</Link>
        </div>
      </section>
    );
  }

  const deptMembers = members.filter((m) => (m.department_slugs || []).includes(dept.slug));
  const deptPubs = publications.filter((p) => (p.department_slugs || []).includes(dept.slug));

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <Link to="/research/departments" className="btn--link" style={{ marginBottom: "0.75rem" }}>
            <ArrowLeft size={15} /> All Research Departments
          </Link>
          <h1>{dept.name}</h1>
          <p className="section-lead">{dept.description || dept.short_desc}</p>

          <div style={{ marginTop: "1.25rem", display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
            <div className="tabs">
              <Link to={`/research/${dept.slug}`} className={`tab-btn${subTab === "overview" ? " active" : ""}`}>Overview</Link>
              <Link to={`/research/${dept.slug}/researchers`} className={`tab-btn${subTab === "researchers" ? " active" : ""}`}>
                Researchers ({deptMembers.length})
              </Link>
              <Link to={`/research/${dept.slug}/research`} className={`tab-btn${subTab === "research" ? " active" : ""}`}>
                Outputs ({deptPubs.length})
              </Link>
            </div>
            <span className="badge badge--muted">Lead: {dept.lead_name}</span>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="site-container">
          {subTab === "overview" && (
            <div className="split-36">
              <div className="card">
                <span className="eyebrow">Department Summary</span>
                <h3 style={{ marginBottom: "0.5rem" }}>Focus Tags</h3>
                <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginBottom: "1.2rem" }}>
                  {(dept.tags || []).map((t) => <span key={t} className="badge">{t}</span>)}
                </div>
                <p className="muted" style={{ fontSize: "0.9rem" }}>Lead: <strong style={{ color: "var(--text)" }}>{dept.lead_name}</strong></p>
                {dept.lead_title && <p className="muted" style={{ fontSize: "0.84rem" }}>{dept.lead_title}</p>}
              </div>

              <div style={{ display: "grid", gap: "1.5rem" }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
                    <h2 style={{ fontSize: "1.35rem", margin: 0 }}>Linked Researchers</h2>
                    <Link to={`/research/${dept.slug}/researchers`} className="btn--link">View all</Link>
                  </div>
                  <div className="grid-2">
                    {deptMembers.slice(0, 4).map((m) => (
                      <Link key={m.slug} to={`/team/${m.slug}`} className="card" style={{ padding: "1rem", color: "inherit" }}>
                        <span className="badge badge--muted">{m.membership_tier}</span>
                        <strong style={{ display: "block", marginTop: "0.45rem" }}>{m.name}</strong>
                        <small className="muted">{m.role_title}</small>
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
                    <h2 style={{ fontSize: "1.35rem", margin: 0 }}>Recent Department Outputs</h2>
                    <Link to={`/research/${dept.slug}/research`} className="btn--link">View all</Link>
                  </div>
                  <div style={{ display: "grid", gap: "0.85rem" }}>
                    {deptPubs.slice(0, 3).map((p) => (
                      <Link key={p.slug} to={`/achievements/${p.slug}`} className="card" style={{ padding: "1.1rem", color: "inherit" }}>
                        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.35rem" }}>
                          <span className="badge">{p.pub_type}</span>
                          <span className="badge badge--muted">{p.year}</span>
                        </div>
                        <strong>{p.title}</strong>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {subTab === "researchers" && (
            <div className="grid-3">
              {deptMembers.map((m) => (
                <Link key={m.slug} to={`/team/${m.slug}`} className="card card--accent-top" style={{ color: "inherit" }}>
                  <div style={{ display: "flex", gap: "0.85rem", alignItems: "center", marginBottom: "0.75rem" }}>
                    <Users size={20} color="var(--primary)" />
                    <span className="badge badge--muted">{m.membership_tier}</span>
                  </div>
                  <h3 style={{ marginBottom: "0.25rem" }}>{m.name}</h3>
                  <p className="muted" style={{ fontSize: "0.88rem", marginBottom: "0.35rem" }}>{m.role_title}</p>
                  <small className="muted">{m.affiliation}</small>
                </Link>
              ))}
            </div>
          )}

          {subTab === "research" && (
            <div style={{ display: "grid", gap: "1rem" }}>
              {deptPubs.map((p) => (
                <Link key={p.slug} to={`/achievements/${p.slug}`} className="card" style={{ color: "inherit" }}>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.45rem" }}>
                    <span className="badge">{p.pub_type}</span>
                    <span className="badge badge--emerald">{p.status}</span>
                    <span className="badge badge--muted">{p.year}</span>
                  </div>
                  <h3 style={{ marginBottom: "0.3rem" }}>{p.title}</h3>
                  <p className="muted" style={{ fontSize: "0.88rem", marginBottom: 0 }}>{(p.authors || []).join(", ")} · {p.venue}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
